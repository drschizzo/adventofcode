import unittest
from collections import deque
from pathlib import Path

from days.day12.solution import BOTTOM, LEFT, RIGHT, STEPS, TOP, crossing, mundane, parse, part1

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


def unfold(rooms, expansions, root="T"):
    """The real map, built character by character (only for small cases)."""
    names = list(rooms[root][0])
    for _ in range(expansions):
        n = len(rooms[root][0])
        names = ["".join(rooms[ch][0][i] for ch in row) for row in names for i in range(n)]
    n = len(rooms[root][1])
    return ["".join(rooms[ch][1][i] for ch in row) for row in names for i in range(n)]


def brute_force(grid):
    """Breadth-first search from the whole left column to the right column."""
    size = len(grid)
    dist = {(r, 0): 0 for r in range(size) if grid[r][0] == "."}
    queue = deque(dist)
    while queue:
        r, c = queue.popleft()
        if c == size - 1:
            return dist[(r, c)]
        for dr, dc in STEPS:
            a, b = r + dr, c + dc
            if 0 <= a < size and 0 <= b < size and grid[a][b] == "." and (a, b) not in dist:
                dist[(a, b)] = dist[(r, c)] + 1
                queue.append((a, b))
    return None


class Day12(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(sorted(EXAMPLE), ["2", "9", "T", "t"])
        template, plan = EXAMPLE["T"]
        self.assertEqual(template[0], "92tt9")
        self.assertEqual(plan[2], "..#..")

    def test_mundane_tables(self):
        self.assertEqual(mundane(EXAMPLE["T"][1])[LEFT][RIGHT], 6)
        # Room "9" connects none of its doorways.
        table = mundane(EXAMPLE["9"][1])
        self.assertTrue(all(table[i][j] is None for i in range(4) for j in range(4) if i != j))
        # Room "2" links left with top, and right with bottom.
        table = mundane(EXAMPLE["2"][1])
        self.assertEqual(table[LEFT][TOP], 4)
        self.assertEqual(table[RIGHT][BOTTOM], 4)
        self.assertIsNone(table[LEFT][RIGHT])

    def test_unfolded_map(self):
        grid = unfold(EXAMPLE, 0)
        self.assertEqual(len(grid), 25)
        self.assertEqual(grid[12], "..#....#....#....#....#..")

    def test_against_brute_force(self):
        for expansions, expected in ((0, 40), (1, 222), (2, 1168)):
            self.assertEqual(brute_force(unfold(EXAMPLE, expansions)), expected)
            self.assertEqual(crossing(EXAMPLE, expansions), expected)

    def test_example(self):
        self.assertEqual(part1(EXAMPLE), 19472200)


if __name__ == "__main__":
    unittest.main()
