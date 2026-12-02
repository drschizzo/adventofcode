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


def select_by_count(counts, k, most_frequent):
    """Return the k most frequent IDs (or the k least frequent ones)."""
    ranked = sorted(counts, key=lambda id_: counts[id_], reverse=most_frequent)
    # If the k-th and (k+1)-th IDs share the same count, the answer is ambiguous.
    if len(ranked) > k and counts[ranked[k - 1]] == counts[ranked[k]]:
        raise ValueError(f"tie at rank {k}: the selection is ambiguous")
    return ranked[:k]


def product(values):
    result = 1
    for value in values:
        result *= value
    return result


def part1(ids):
    return product(select_by_count(count_occurrences(ids), 3, most_frequent=True))


def part2(ids):
    return product(select_by_count(count_occurrences(ids), 3, most_frequent=False))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day01.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    ids = parse(path.read_text())
    print("Part 1:", part1(ids))
    print("Part 2:", part2(ids))
