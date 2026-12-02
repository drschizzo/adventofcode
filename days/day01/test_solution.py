import unittest
from pathlib import Path

from days.day01.solution import count_occurrences, parse, part1, part2, select_by_count

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


class Day01(unittest.TestCase):
    def test_counts(self):
        self.assertEqual(
            count_occurrences(EXAMPLE),
            {57: 6, 55: 1, 76: 4, 78: 3, 45: 2, 43: 5},
        )

    def test_most_frequent(self):
        counts = count_occurrences(EXAMPLE)
        self.assertEqual(select_by_count(counts, 3, most_frequent=True), [57, 43, 76])

    def test_least_frequent(self):
        counts = count_occurrences(EXAMPLE)
        self.assertEqual(select_by_count(counts, 3, most_frequent=False), [55, 45, 78])

    def test_part1(self):
        self.assertEqual(part1(EXAMPLE), 186276)

    def test_part2(self):
        self.assertEqual(part2(EXAMPLE), 193050)

    def test_tie_is_reported(self):
        counts = {1: 3, 2: 2, 3: 1, 4: 1}
        with self.assertRaises(ValueError):
            select_by_count(counts, 3, most_frequent=True)
        with self.assertRaises(ValueError):
            select_by_count({1: 1, 2: 2, 3: 3, 4: 3}, 3, most_frequent=False)


if __name__ == "__main__":
    unittest.main()
