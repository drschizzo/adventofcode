import unittest
from pathlib import Path

import random

from days.day02.solution import COLORS, distance, parse, part1, part2, rearrange, travel

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


class Day02(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(EXAMPLE, "obbvb")
        with self.assertRaises(ValueError):
            parse("roxgb")

    def test_distance(self):
        self.assertEqual(distance(0, "o"), 1)
        self.assertEqual(distance(0, "r"), 6)
        self.assertEqual(distance(1, "b"), 3)
        self.assertEqual(distance(4, "v"), 1)
        self.assertEqual(distance(5, "b"), 5)

    def test_example_steps(self):
        # Distances listed in the puzzle statement for "obbvb".
        steps = [travel(EXAMPLE[:i + 1]) - travel(EXAMPLE[:i]) for i in range(len(EXAMPLE))]
        self.assertEqual(steps, [1, 3, 6, 1, 5])

    def test_part1(self):
        self.assertEqual(part1(EXAMPLE), 16)
        self.assertEqual(part1("roygbv"), 11)
        self.assertEqual(part1("vbgyor"), 30)
        self.assertEqual(part1("vvvvvv"), 35)
        self.assertEqual(part1(""), 0)

    def test_rearrange(self):
        self.assertEqual(rearrange("rybryb"), "rrbbyy")
        self.assertEqual(rearrange("vrvbvg"), "rvvvbg")

    def test_part2(self):
        self.assertEqual(part2("rybryb"), 32)
        self.assertEqual(part2("vrvbvg"), 33)
        self.assertEqual(part2("groovyyoyo"), 55)
        self.assertEqual(part2("roygbvroygbvroygbv"), 103)

    def test_blocks_and_formula(self):
        # The greedy order is always: every r, then every v, b, g, y, o.
        # Its total is 6n minus the backward gap from red to the last colour used.
        rng = random.Random(2)
        for _ in range(300):
            program = "".join(rng.choice(COLORS) for _ in range(rng.randrange(1, 30)))
            blocks = "".join(c * program.count(c) for c in "rvbgyo")
            self.assertEqual(rearrange(program), blocks)
            drop = (-COLORS.index(blocks[-1])) % 6
            self.assertEqual(part2(program), 6 * len(program) - drop)


if __name__ == "__main__":
    unittest.main()
