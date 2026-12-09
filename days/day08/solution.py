"""Advent of Code 2026, day 8: Word Pass."""

import re
import sys
from math import isqrt
from pathlib import Path

OFFSET = 100_000_000_000_000  # part 2: added to the password start
INPUT = re.compile(r"Seed: ([a-z]+)\s+Password start: (\d+)\s+Password length: (\d+)\s*")


def parse(text):
    """Read the seed, the password start (counted from 1) and its length."""
    m = INPUT.fullmatch(text.strip() + "\n")
    if not m:
        raise ValueError("expected 'Seed:', 'Password start:' and 'Password length:' lines")
    return m[1], int(m[2]), int(m[3])


def extend(seed, size):
    """Apply the steps to the seed until the string holds at least `size` letters.

    Step n copies the n letters that start at the n-th letter (positions n to
    2n - 1, counted from 1, that is indices n - 1 to 2n - 2) to the end of the
    string, in reverse order. The letters are kept in a list, to which each
    step appends in place.
    """
    letters = list(seed)
    step = 0
    while len(letters) < size:
        step += 1
        if len(letters) < 2 * step - 1:
            raise ValueError(f"step {step} needs {2 * step - 1} letters, the string has {len(letters)}")
        letters.extend(reversed(letters[step - 1 : 2 * step - 1]))
    return "".join(letters)


def password(seed, start, length):
    """The `length` letters that begin at letter number `start` (counted from 1)."""
    if start < 1 or length < 0:
        raise ValueError("the password must start at letter 1 or later")
    text = extend(seed, start - 1 + length)
    return text[start - 1 : start - 1 + length]


def step_of(seed_length, position):
    """The step that added the letter at `position` (counted from 1, past the seed).

    After n steps the string holds seed_length + n(n + 1)/2 letters, so the
    answer is the smallest n for which that length reaches `position`. isqrt
    gives the largest n with n(n + 1)/2 <= position - seed_length exactly, even
    for huge positions; one more step is needed unless it lands on the position.
    """
    m = position - seed_length
    n = (isqrt(8 * m + 1) - 1) // 2
    return n if n * (n + 1) // 2 == m else n + 1


def source(seed_length, position):
    """The earlier position that the letter at `position` is a copy of.

    Step n adds its letters after position seed_length + (n - 1)n/2. The j-th
    letter it adds is, because of the reversal, the j-th last letter it read:
    position 2n - j.
    """
    n = step_of(seed_length, position)
    j = position - (seed_length + (n - 1) * n // 2)
    return 2 * n - j


def letter_at(seed, position):
    """The letter at `position` (counted from 1), without building the string:
    follow the copies back until they land in the seed."""
    if position < 1:
        raise ValueError("positions start at 1")
    if len(seed) < 2 and position > len(seed) + 1:
        raise ValueError("a seed of one letter cannot go past step 1")
    while position > len(seed):
        position = source(len(seed), position)
    return seed[position - 1]


def part1(seed, start, length):
    return password(seed, start, length)


def part2(seed, start, length, offset=OFFSET):
    """The password now starts far beyond what could be built: trace each letter."""
    start += offset
    return "".join(letter_at(seed, p) for p in range(start, start + length))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day08.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    seed, start, length = parse(path.read_text())
    print("Part 1:", part1(seed, start, length))
    print("Part 2:", part2(seed, start, length))
