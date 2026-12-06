import itertools
import random
import unittest
from pathlib import Path

from days.day05.solution import parse, part1, part2, reachable

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())

# The list of the statement, each number with one way to obtain it.
STATEMENT = {
    0: "", 1: "[9][oct][bksp]", 2: "[9][/2][/2]", 4: "[9][/2]", 5: "[9][oct][/2]",
    8: "[9][*9][bksp]", 9: "[9]", 11: "[9][oct]", 13: "[9][oct][oct]", 36: "[9][/2][*9]",
    40: "[9][*9][/2]", 49: "[9][9][/2]", 81: "[9][*9]", 89: "[9][*9][1->9]", 99: "[9][9]",
    119: "[9][oct][9]", 121: "[9][*9][oct]", 143: "[9][9][oct]", 729: "[9][*9][*9]",
    819: "[9][*9][9]", 891: "[9][9][*9]", 999: "[9][9][9]",
}


def run(sequence, value=0):
    for press in parse(sequence):
        value = press(value)
    return value


def brute_force(buttons, presses, largest=None):
    """Try every sequence of at most `presses` buttons, without pruning.

    With `largest`, a press whose result does not fit leaves the value as is.
    """
    values = set()
    for n in range(presses + 1):
        for sequence in itertools.product(buttons, repeat=n):
            value = 0
            for press in sequence:
                result = press(value)
                if largest is None or result <= largest:
                    value = result
            values.add(value)
    return values


class Day05(unittest.TestCase):
    def test_buttons_of_the_statement(self):
        self.assertEqual(run("[3]"), 3)
        self.assertEqual(run("[3][3]"), 33)
        self.assertEqual(run("[*11]"), 0)
        self.assertEqual(run("[*11]", 123), 1353)
        self.assertEqual(run("[/7]", 118), 16)
        self.assertEqual(run("[/7][/7]", 118), 2)
        self.assertEqual(run("[1->8]", 101), 808)
        self.assertEqual(run("[0->8]"), 8)
        self.assertEqual(run("[oct]", 123), 173)
        self.assertEqual(run("[oct][oct]", 123), 255)
        self.assertEqual(run("[bksp]", 26), 2)
        self.assertEqual(run("[bksp][bksp][bksp]", 26), 0)

    def test_more_buttons(self):
        self.assertEqual(run("[12][34]"), 1234)  # several digits at once
        self.assertEqual(run("[0][0]"), 0)
        self.assertEqual(run("[1->0]", 10), 0)  # "00" is the number 0
        self.assertEqual(run("[12->3]", 1212), 33)
        self.assertEqual(run("[oct]"), 0)

    def test_parse_errors(self):
        with self.assertRaises(ValueError):
            parse("[9] [sqrt]")
        with self.assertRaises(ValueError):
            parse("[/0]")

    def test_statement_list(self):
        self.assertEqual(reachable(EXAMPLE, 3), set(STATEMENT))
        for number, sequence in STATEMENT.items():
            self.assertEqual(run(sequence), number)
            self.assertLessEqual(sequence.count("["), 3)

    def test_example(self):
        self.assertEqual(part1(EXAMPLE), 4268)

    def test_fewer_presses(self):
        self.assertEqual(reachable(EXAMPLE, 0), {0})
        self.assertEqual(reachable(EXAMPLE, 1), {0, 9})
        self.assertEqual(reachable(parse(""), 3), {0})

    def test_against_brute_force(self):
        kinds = ["[{d}]", "[*{d}]", "[/{p}]", "[{d}->{e}]", "[oct]", "[bksp]"]
        rng = random.Random(5)
        for _ in range(200):
            text = " ".join(
                rng.choice(kinds).format(d=rng.randrange(10), e=rng.randrange(10), p=rng.randrange(1, 10))
                for _ in range(rng.randrange(1, 6))
            )
            buttons = parse(text)
            self.assertEqual(reachable(buttons, 4), brute_force(buttons, 4), text)
            self.assertEqual(reachable(buttons, 4, 99), brute_force(buttons, 4, 99), text)

    def test_example_part2(self):
        self.assertEqual(part2(EXAMPLE), 35332647)
        values = reachable(EXAMPLE, largest=9999)
        self.assertEqual(len(values), 8040)
        self.assertLessEqual(max(values), 9999)
        # Fifteen presses are enough: a sixteenth brings nothing new.
        self.assertEqual(reachable(EXAMPLE, 15, 9999), values)
        self.assertLess(len(reachable(EXAMPLE, 14, 9999)), len(values))

    def test_screen_limit(self):
        # From the statement: [*2] turns 4096 into 8192, then does nothing.
        self.assertEqual(reachable(parse("[4096] [*2]"), largest=9999), {0, 4096, 8192})
        # With three digits at most, the four-digit results 9999, 8991, 6561... never appear.
        self.assertEqual(reachable(parse("[9] [*9]"), presses=4, largest=999), {0, 9, 99, 81, 999, 891, 819, 729})

    def test_any_number_of_presses_stops(self):
        # Without a screen limit the search still ends when nothing new appears.
        self.assertEqual(reachable(parse("[0->9] [/2] [9->7]")), {0, 9, 4, 7, 2, 3, 1})


if __name__ == "__main__":
    unittest.main()
