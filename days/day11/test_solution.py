import random
import unittest
from pathlib import Path

from days.day11.solution import execute, merge, parse, part1, part2, preimage

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


class Day11(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(len(EXAMPLE), 12)
        self.assertEqual(EXAMPLE[0], ("add", 48, "<", 460))
        self.assertEqual(EXAMPLE[1], ("sub", 1538, None, None))
        self.assertEqual(EXAMPLE[4], ("add", -8, ">", 1554))

    def test_statement(self):
        # The two instructions given as an illustration in the statement.
        self.assertEqual(execute(parse("acc = acc + -3\nacc = 93 - acc"), 11), 85)
        once = parse("acc = acc + 10 if acc < 100")
        self.assertEqual(execute(once, 90), 100)
        self.assertEqual(execute(once, 100), 100)

    def test_example(self):
        self.assertEqual(part1(EXAMPLE), 3545)

    def test_strict_bounds(self):
        # The conditions are strict: equality does not trigger them.
        self.assertEqual(execute(parse("acc = acc + 1 if acc > 5"), 5), 5)
        self.assertEqual(execute(parse("acc = acc + 1 if acc < 5"), 5), 5)

    def test_unreadable(self):
        with self.assertRaises(ValueError):
            parse("acc = acc * 2")


class Day11Part2(unittest.TestCase):
    def test_example(self):
        values = [v for lo, hi in preimage(EXAMPLE, 2026) for v in range(lo, hi + 1)]
        self.assertEqual(values[:4], [412, 415, 416, 421])
        self.assertEqual(values[-3:], [503, 504, 507])
        self.assertEqual(part2(EXAMPLE), 40)

    def test_merge(self):
        self.assertEqual(merge([(5, 6), (1, 2), (3, 4), (8, 9)]), [(1, 6), (8, 9)])

    def test_no_condition(self):
        # Translations and reflections only: exactly one starting value.
        program = parse("acc = 1538 - acc\nacc = acc + 513")
        self.assertEqual(preimage(program, 2026), [(25, 25)])

    def test_against_brute_force(self):
        # Small random programs: every value whose image is the target lies
        # within a few thousand of zero, so a scan finds them all.
        rng = random.Random(11)
        for _ in range(300):
            lines = []
            for _ in range(rng.randint(1, 8)):
                x = rng.randint(-30, 30)
                line = f"acc = acc + {x}" if rng.random() < 0.5 else f"acc = {x} - acc"
                if rng.random() < 0.6:
                    line += f" if acc {rng.choice('<>')} {rng.randint(-20, 20)}"
                lines.append(line)
            program = parse("\n".join(lines))
            target = rng.randint(-10, 10)
            expected = [v for v in range(-1000, 1001) if execute(program, v) == target]
            found = [v for lo, hi in preimage(program, target) for v in range(lo, hi + 1)]
            self.assertEqual(found, expected)


if __name__ == "__main__":
    unittest.main()
