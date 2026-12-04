"""Advent of Code 2026, day 4: Perilous Pier."""

import sys
from pathlib import Path

COLORS = "roygbv"
UNKNOWN = "?"


def parse(text):
    """Turn the list into barcodes, one per line."""
    barcodes = text.split()
    for barcode in barcodes:
        if set(barcode) - set(COLORS + UNKNOWN):
            raise ValueError(f"unexpected character in barcode {barcode!r}")
    return barcodes


def instructions(barcode, length):
    """Return instructions of the given length that print the barcode, or None.

    The printer repeats its instructions, so instruction i prints positions
    i, i + length, i + 2 * length... All the known colors at these positions
    must be the same. An instruction that no known color constrains is left
    as "?": any color will do.
    """
    program = [UNKNOWN] * length
    for position, color in enumerate(barcode):
        if color == UNKNOWN:
            continue
        slot = position % length
        if program[slot] == UNKNOWN:
            program[slot] = color
        elif program[slot] != color:
            return None  # two different known colors would share one instruction
    return "".join(program)


def fewest_instructions(barcode):
    """Smallest number of instructions that prints the barcode.

    A length that works does not make the next one work (see the explanation
    page), so every length is tried in increasing order. The barcode's own
    length always works. Each try usually stops at the first conflict, early
    in the second row of the folded barcode. An empty barcode needs none.
    """
    lengths = range(1, len(barcode) + 1)
    return next((n for n in lengths if instructions(barcode, n) is not None), 0)


def part1(barcodes):
    return sum(fewest_instructions(barcode) for barcode in barcodes)


def part2(barcodes):
    """The lines are pieces of a single barcode: join them, then solve once."""
    return fewest_instructions("".join(barcodes))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day04.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    barcodes = parse(path.read_text())
    print("Part 1:", part1(barcodes))
    print("Part 2:", part2(barcodes))
