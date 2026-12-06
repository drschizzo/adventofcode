import random
import unittest
from pathlib import Path

from days.day06.solution import ANCHORS, SYMMETRIES, layout, orient, parse, part1, part2, rings

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


def manual(n, rng, torus=False):
    """Write the manual of an n x n grid whose lights carry shuffled IDs.

    Returns the text and the grid of IDs. Each wire is listed once, under one
    of its two lights chosen at random, and the lines come in random order.
    """
    ids = rng.sample(range(1, 10 * n * n), n * n)
    grid = [ids[row * n:(row + 1) * n] for row in range(n)]
    lines = {}
    for row in range(n):
        for col in range(n):
            for r, c in ((row + 1, col), (row, col + 1)):
                if torus:
                    r, c = r % n, c % n
                elif r == n or c == n:
                    continue
                a, b = grid[row][col], grid[r][c]
                if rng.random() < 0.5:
                    a, b = b, a
                lines.setdefault(a, []).append(b)
    text = "\n".join(f"{a}-{','.join(map(str, bs))}" for a, bs in rng.sample(list(lines.items()), len(lines)))
    return text, grid


class Day06(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(EXAMPLE[6], {9, 8, 1, 5})
        self.assertEqual(EXAMPLE[4], {1, 9})  # 4 has no line of its own
        self.assertEqual(sum(len(others) for others in EXAMPLE.values()), 2 * 12)
        self.assertEqual(parse("1-2"), parse("2-1"))

    def test_parse_errors(self):
        for text in ("7", "7-", "7-7", "a-b"):
            with self.assertRaises(ValueError, msg=text):
                parse(text)

    def test_example(self):
        self.assertEqual(rings(EXAMPLE), [{4, 9, 2, 1, 5, 3, 8, 7}, {6}])
        self.assertEqual(part1(EXAMPLE), 6)

    def test_odd_grids(self):
        rng = random.Random(6)
        for n in (3, 5, 7, 9, 21):
            text, grid = manual(n, rng)
            peeled = rings(parse(text))
            self.assertEqual([len(ring) for ring in peeled], [4 * (n - 1 - 2 * k) for k in range(n // 2)] + [1])
            self.assertEqual(part1(parse(text)), grid[n // 2][n // 2])

    def test_even_grid_has_no_middle(self):
        rng = random.Random(6)
        for n in (2, 4, 6):
            text, grid = manual(n, rng)
            self.assertEqual(len(rings(parse(text))[-1]), 4)
            with self.assertRaises(ValueError):
                part1(parse(text))

    def test_not_a_grid(self):
        # On a torus every light has four neighbours: there is no border to start from.
        text, _ = manual(5, random.Random(6), torus=True)
        with self.assertRaises(ValueError):
            rings(parse(text))

    def test_example_part2(self):
        anchors = {1: (11, 20), 2: (10, 22), 3: (12, 20)}
        self.assertEqual(part2(EXAMPLE, anchors, 7), "12,22")
        placed = orient(layout(EXAMPLE), anchors)
        # Row by row (y), from left to right (x): the drawing of the statement,
        # flipped along its diagonal.
        rows = [[light for x in range(10, 13) for light, place in placed.items() if place == (x, y)]
                for y in range(20, 23)]
        self.assertEqual(rows, [[4, 1, 3], [9, 6, 8], [2, 5, 7]])

    def test_symmetries_are_distinct(self):
        images = {tuple(turn(x, y) for x, y in ((1, 0), (0, 1))) for turn in SYMMETRIES}
        self.assertEqual(len(images), 8)

    def test_layout_rebuilds_the_grid(self):
        rng = random.Random(6)
        for n in (1, 2, 3, 4, 8, 15):
            text, grid = manual(n, rng) if n > 1 else ("", [[5]])
            wires = parse(text) if n > 1 else {5: set()}
            position = layout(wires)
            # The grid is found up to one of the eight symmetries.
            truth = {grid[y][x]: (x, y) for y in range(n) for x in range(n)}
            fits = [turn for turn in SYMMETRIES
                    if len({(a[0] - b[0], a[1] - b[1]) for light, b in truth.items()
                            for a in [turn(*position[light])]}) == 1]
            self.assertEqual(len(fits), 1 if n > 1 else 8, n)
            if n > 2:
                # With three lights that are not in a line, the orientation is unique.
                anchors = {grid[0][0]: (100, 100), grid[0][1]: (101, 100), grid[1][0]: (100, 101)}
                self.assertEqual(orient(position, anchors), {light: (100 + x, 100 + y) for light, (x, y) in truth.items()})

    def test_ambiguous_anchors(self):
        # Two lights only: a flip along their line also fits.
        with self.assertRaises(ValueError):
            orient(layout(EXAMPLE), {1: (0, 0), 6: (1, 0)})
        # Targets that no turn can reach (1 and 2 are three wires apart, not one).
        with self.assertRaises(ValueError):
            orient(layout(EXAMPLE), {1: (0, 0), 2: (1, 0), 3: (5, 5)})

    def test_layout_errors(self):
        with self.assertRaises(ValueError):
            layout(parse("1-2,3"))  # three lights cannot form a square
        text, _ = manual(4, random.Random(6), torus=True)
        with self.assertRaises(ValueError):
            layout(parse(text))

    def test_middle_agrees_with_layout(self):
        rng = random.Random(7)
        for n in (3, 5, 11):
            text, _ = manual(n, rng)
            wires = parse(text)
            middle = {light for light, place in layout(wires).items() if place == (n // 2, n // 2)}
            self.assertEqual(middle, {part1(wires)})


if __name__ == "__main__":
    unittest.main()
