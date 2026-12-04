import itertools
import random
import unittest
from pathlib import Path

from days.day04.solution import COLORS, UNKNOWN, fewest_instructions, instructions, parse, part1, part2

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())
EXAMPLE2 = parse((Path(__file__).parent / "example2.txt").read_text())


def printed(program, length):
    """What the printer produces from the program, cut to the given length."""
    return (program * length)[:length]


def matches(barcode, output):
    return all(want in (UNKNOWN, got) for want, got in zip(barcode, output))


def brute_force(barcode):
    """Try every program of length 1, 2, ... over the colors of the barcode."""
    palette = sorted(set(barcode) - {UNKNOWN}) or ["r"]
    for n in itertools.count(1):
        for program in itertools.product(palette, repeat=n):
            if matches(barcode, printed("".join(program), len(barcode))):
                return n


class Day04(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(EXAMPLE, ["rgbrgbrgbr", "?rv", "o??v???y", "??bg?v??", "??b?????", "???"])
        with self.assertRaises(ValueError):
            parse("rgx\n")

    def test_example(self):
        self.assertEqual([fewest_instructions(b) for b in EXAMPLE], [3, 2, 5, 4, 1, 1])
        self.assertEqual(part1(EXAMPLE), 16)

    def test_instructions(self):
        self.assertEqual(instructions("rgbrgbrgbr", 3), "rgb")
        self.assertEqual(instructions("?rv", 2), "vr")
        self.assertEqual(instructions("o??v???y", 5), "o?yv?")
        self.assertIsNone(instructions("o??v???y", 4))
        self.assertEqual(instructions("???", 1), "?")

    def test_not_monotonic(self):
        # 5 instructions work for o??v???y, 6 too, but 7 do not.
        self.assertIsNotNone(instructions("o??v???y", 6))
        self.assertIsNone(instructions("o??v???y", 7))

    def test_neighbours_are_not_enough(self):
        # Comparing each position with the one `length` before is not enough:
        # o?v has no conflict between neighbours, yet o and v share instruction 0.
        self.assertIsNone(instructions("o?v", 1))
        self.assertEqual(fewest_instructions("o?v"), 3)

    def test_printed_output_matches(self):
        for barcode in EXAMPLE:
            n = fewest_instructions(barcode)
            program = instructions(barcode, n).replace(UNKNOWN, "r")
            self.assertTrue(matches(barcode, printed(program, len(barcode))))

    def test_against_brute_force(self):
        rng = random.Random(4)
        for _ in range(300):
            length = rng.randrange(1, 9)
            unknown = rng.random()
            colors = COLORS[: rng.randrange(1, 4)]
            barcode = "".join(UNKNOWN if rng.random() < unknown else rng.choice(colors) for _ in range(length))
            self.assertEqual(fewest_instructions(barcode), brute_force(barcode), barcode)

    def test_example_part2(self):
        barcode = "".join(EXAMPLE2)
        self.assertEqual(barcode, "rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r")
        self.assertEqual(part2(EXAMPLE2), 16)
        # The program of the statement fits the free instructions of ours.
        program = instructions(barcode, 16)
        self.assertTrue(matches(program, "rrovbrgogryybvro"))
        self.assertTrue(matches(barcode, printed("rrovbrgogryybvro", len(barcode))))

    def test_empty(self):
        self.assertEqual(part1(parse("")), 0)
        self.assertEqual(part2(parse("")), 0)


if __name__ == "__main__":
    unittest.main()
