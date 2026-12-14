"""Advent of Code 2026, day 11: Sprawling Warehouse."""

import re
import sys
from pathlib import Path

ITEM = 2026

LINE = re.compile(
    r"acc = (?:acc \+ (?P<add>-?\d+)|(?P<sub>-?\d+) - acc)"
    r"(?: if acc (?P<op>[<>]) (?P<bound>-?\d+))?"
)


def parse(text):
    """One tuple (kind, x, op, bound) per line.

    kind is "add" for `acc = acc + X` and "sub" for `acc = X - acc`;
    op and bound are None when the instruction has no condition.
    """
    program = []
    for line in text.strip().splitlines():
        m = LINE.fullmatch(line.strip())
        if not m:
            raise ValueError(f"cannot read: {line!r}")
        kind = "add" if m["add"] is not None else "sub"
        x = int(m["add"] if kind == "add" else m["sub"])
        bound = int(m["bound"]) if m["bound"] is not None else None
        program.append((kind, x, m["op"], bound))
    return program


def applies(acc, op, bound):
    """Whether the condition `if acc <op> bound` holds (always, without one)."""
    if op is None:
        return True
    return acc < bound if op == "<" else acc > bound


def execute(program, acc):
    """Run the program from top to bottom and return the final accumulator."""
    for kind, x, op, bound in program:
        if applies(acc, op, bound):
            acc = acc + x if kind == "add" else x - acc
    return acc


def part1(program):
    return execute(program, ITEM)


def merge(intervals):
    """Sort integer intervals (lo, hi) and join those that overlap or touch."""
    merged = []
    for lo, hi in sorted(intervals):
        if merged and lo <= merged[-1][1] + 1:
            merged[-1] = (merged[-1][0], max(merged[-1][1], hi))
        else:
            merged.append((lo, hi))
    return merged


def split(intervals, op, bound):
    """The parts of the intervals where `acc <op> bound` holds, and the rest."""
    holds, fails = [], []
    for lo, hi in intervals:
        if op == "<":
            cut = bound - 1  # holds on [lo, cut], fails on [cut + 1, hi]
        else:
            cut = bound      # fails on [lo, cut], holds on [cut + 1, hi]
        low, high = (lo, min(hi, cut)), (max(lo, cut + 1), hi)
        for part, side in ((low, holds if op == "<" else fails), (high, fails if op == "<" else holds)):
            if part[0] <= part[1]:
                side.append(part)
    return holds, fails


def preimage(program, target):
    """Every starting value that the program turns into `target`, as sorted,
    disjoint intervals of integers.

    The program is walked backwards. `wanted` holds the values that, at this
    point of the program, lead to `target`. A value a before an instruction
    leads there if the instruction runs on a and its result is wanted, or if
    it does not run and a itself is wanted. Each instruction is a translation
    or a reflection, so the values whose result is wanted form intervals too.
    """
    wanted = [(target, target)]
    for kind, x, op, bound in reversed(program):
        if kind == "add":
            moved = [(lo - x, hi - x) for lo, hi in wanted]
        else:
            moved = [(x - hi, x - lo) for lo, hi in wanted]
        if op is None:
            wanted = merge(moved)
        else:
            runs, _ = split(moved, op, bound)
            _, stays = split(wanted, op, bound)
            wanted = merge(runs + stays)
    return wanted


def part2(program):
    return sum(hi - lo + 1 for lo, hi in preimage(program, ITEM))


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parents[2] / "inputs" / "day11.txt"
    program = parse(path.read_text())
    print("Part 1:", part1(program))
    print("Part 2:", part2(program))


if __name__ == "__main__":
    main()
