import random
import unittest
from pathlib import Path

from days.day03.solution import parse, part1, part2, squares, tree_positions

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())

# Small maps of the puzzle statement, with their number of squares.
MAPS_PART1 = [
    ("#...# ..... ..... ..... #...#", 1),
    (".#..# ..... ..... .#..# .....", 1),
    ("..... ..... .##.. .##.. .....", 1),
    ("#.### .##.# ##.## .#.#. .##.#", 1),
    ("#..# .##. .##. #..#", 2),
    ("#...# ..... ..#.# ..... #.#.#", 2),
    ("#...#.. ....... ..#...# ....... #...#.. ....... ..#...#", 2),
    (".##.. .##.# ..... #.##. ..##.", 2),
    ("#.#.# ..... #.#.# ..... #.#.#", 5),
    ("##### ##### ##### ##### #####", 30),
]
MAPS_PART2 = [
    ("#...# ..... ..... ..... #...#", 1),
    (".#... ....# ..... #.... ...#.", 1),
    ("..#.. ..... #...# ..... ..#..", 1),
    ("....#.. ....... #...... ....... ......# ....... ..#....", 1),
    ("#..#..# ....... ....... #..#..# ....... ....... #..#..#", 6),
    ("..#.... ....#.. .#....# ...#... #....#. ..#.... ....#..", 6),
    ("#.### .##.# ##.## .#.#. .##.#", 5),
    ("####### ####### ####### ####### ####### ####### #######", 196),
]


def brute_force(rows, rotated):
    """Try every corner A and every side (dr, dc) that stays inside the map."""
    height, width = len(rows), len(rows[0]) if rows else 0

    def tree(r, c):
        return 0 <= r < height and 0 <= c < width and rows[r][c] == "#"

    count = 0
    for r in range(height):
        for c in range(width):
            for dr in range(height if rotated else 1):
                for dc in range(1, width):
                    corners = [(r, c), (r + dr, c + dc), (r + dr + dc, c + dc - dr), (r + dc, c - dr)]
                    count += all(tree(*p) for p in corners)
    return count


class Day03(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(EXAMPLE, ["#.#.#", ".....", "#.#.#", ".....", "#.#.#"])
        with self.assertRaises(ValueError):
            parse("#.#\n##\n")
        with self.assertRaises(ValueError):
            parse("#o#\n...\n")

    def test_tree_positions(self):
        self.assertEqual(tree_positions(["#.#", "..#"]), [(0, 0), (0, 2), (1, 2)])

    def test_example_squares(self):
        self.assertEqual(
            sorted(squares(EXAMPLE)),
            [
                ((0, 0), (0, 2), (2, 2), (2, 0)),
                ((0, 0), (0, 4), (4, 4), (4, 0)),
                ((0, 2), (0, 4), (2, 4), (2, 2)),
                ((2, 0), (2, 2), (4, 2), (4, 0)),
                ((2, 2), (2, 4), (4, 4), (4, 2)),
            ],
        )
        # The diamond in the middle of the example is a rotated square.
        self.assertIn(((0, 2), (2, 4), (4, 2), (2, 0)), set(squares(EXAMPLE, rotated=True)))
        self.assertEqual(part2(EXAMPLE), 6)

    def test_statement_maps(self):
        for text, expected in MAPS_PART1:
            with self.subTest(part=1, map=text):
                self.assertEqual(part1(parse(text)), expected)
        for text, expected in MAPS_PART2:
            with self.subTest(part=2, map=text):
                self.assertEqual(part2(parse(text)), expected)

    def test_full_grid_formulas(self):
        # A full n x n grid holds (n - k)^2 bounding boxes of each size k;
        # a box of size k holds one grid-aligned square and k squares in all.
        for n in range(1, 9):
            rows = parse(" ".join(["#" * n] * n))
            self.assertEqual(part1(rows), sum((n - k) ** 2 for k in range(1, n)))
            self.assertEqual(part2(rows), sum(k * (n - k) ** 2 for k in range(1, n)))

    def test_each_square_once(self):
        rows = parse(" ".join(["######"] * 6))
        found = [frozenset(corners) for corners in squares(rows, rotated=True)]
        self.assertEqual(len(found), len(set(found)))

    def test_against_brute_force(self):
        rng = random.Random(3)
        for _ in range(200):
            height, width = rng.randrange(1, 10), rng.randrange(1, 10)
            density = rng.random()
            rows = ["".join("#" if rng.random() < density else "." for _ in range(width)) for _ in range(height)]
            self.assertEqual(part1(rows), brute_force(rows, rotated=False))
            self.assertEqual(part2(rows), brute_force(rows, rotated=True))

    def test_empty(self):
        self.assertEqual(part1(parse("")), 0)
        self.assertEqual(part2(parse("")), 0)


if __name__ == "__main__":
    unittest.main()
