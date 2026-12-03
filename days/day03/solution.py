"""Advent of Code 2026, day 3: Foggy Forest."""

import sys
from pathlib import Path

TREE = "#"


def parse(text):
    """Turn the map into a list of rows of equal length."""
    rows = text.split()
    for row in rows:
        if len(row) != len(rows[0]):
            raise ValueError("all rows of the map must have the same length")
        if set(row) - {TREE, "."}:
            raise ValueError(f"unexpected character in row {row!r}")
    return rows


def tree_positions(rows):
    """Positions (row, column) of every tree, sorted by row, then by column."""
    return [(r, c) for r, row in enumerate(rows) for c, cell in enumerate(row) if cell == TREE]


def squares(rows, rotated=False):
    """Yield the four corners of every square whose corners are all trees.

    A square is found from one of its sides, A -> B, the only one that goes
    right (dc >= 1) and not up (dr >= 0). Turning that side a quarter turn
    clockwise gives the two other corners. Without `rotated`, only horizontal
    sides are tried (dr == 0): these are the grid-aligned squares of part 1.
    """
    trees = tree_positions(rows)
    present = set(trees)
    for i, (r1, c1) in enumerate(trees):
        for j in range(i + 1, len(trees)):
            r2, c2 = trees[j]
            dr, dc = r2 - r1, c2 - c1  # dr >= 0, since the trees are sorted
            if dr > 0 and not rotated:
                break  # every following tree is on a lower row
            if dc < 1:
                continue  # B must be strictly to the right of A
            # A quarter turn clockwise changes the side (dr, dc) into (dc, -dr).
            c = (r2 + dc, c2 - dr)
            d = (r1 + dc, c1 - dr)
            if c in present and d in present:
                yield (r1, c1), (r2, c2), c, d


def part1(rows):
    return sum(1 for _ in squares(rows))


def part2(rows):
    return sum(1 for _ in squares(rows, rotated=True))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day03.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    rows = parse(path.read_text())
    print("Part 1:", part1(rows))
    print("Part 2:", part2(rows))
