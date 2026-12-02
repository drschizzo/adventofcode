"""Advent of Code 2026, day 1: Dusty Shed."""

import sys
from pathlib import Path


def parse(text):
    """Turn the puzzle input into a list of integer IDs."""
    return [int(line) for line in text.split()]


def count_occurrences(ids):
    """Count how many times each ID appears, in a single pass."""
    counts = {}
    for id_ in ids:
        counts[id_] = counts.get(id_, 0) + 1
    return counts


def most_common(counts, k):
    """Return the k most frequent IDs, most frequent first."""
    ranked = sorted(counts, key=lambda id_: counts[id_], reverse=True)
    # If the k-th and (k+1)-th IDs share the same count, the answer is ambiguous.
    if len(ranked) > k and counts[ranked[k - 1]] == counts[ranked[k]]:
        raise ValueError(f"tie at rank {k}: the selection is ambiguous")
    return ranked[:k]


def part1(ids):
    product = 1
    for id_ in most_common(count_occurrences(ids), 3):
        product *= id_
    return product


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day01.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    ids = parse(path.read_text())
    print("Part 1:", part1(ids))
