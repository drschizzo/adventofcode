import unittest
from pathlib import Path

from days.day01.solution import count_occurrences, most_common, parse, part1

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


class Day01(unittest.TestCase):
    def test_counts(self):
        self.assertEqual(
            count_occurrences(EXAMPLE),
            {57: 6, 55: 1, 76: 4, 78: 3, 45: 2, 43: 5},
        )

    def test_top_three(self):
        self.assertEqual(most_common(count_occurrences(EXAMPLE), 3), [57, 43, 76])

    def test_part1(self):
        self.assertEqual(part1(EXAMPLE), 186276)

    def test_tie_is_reported(self):
        with self.assertRaises(ValueError):
            most_common({1: 3, 2: 2, 3: 1, 4: 1}, 3)


if __name__ == "__main__":
    unittest.main()
