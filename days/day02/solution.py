"""Advent of Code 2026, day 2: Fulminating Farmland."""

import sys
from pathlib import Path

# The waypoints repeat this pattern forever; the robot starts on the first "r".
COLORS = "roygbv"
INDEX = {color: i for i, color in enumerate(COLORS)}


def parse(text):
    """Turn the puzzle input into a string of colour letters."""
    program = "".join(text.split())
    for color in program:
        if color not in INDEX:
            raise ValueError(f"unknown colour {color!r}")
    return program


def distance(here, color):
    """Distance from a waypoint of colour index `here` to the next `color` waypoint."""
    gap = (INDEX[color] - here) % len(COLORS)
    # A gap of 0 means the target has our own colour: the next one is a full cycle away.
    return gap if gap else len(COLORS)


def travel(program, start=0):
    """Total distance covered by the robot while following the whole program."""
    here = start
    total = 0
    for color in program:
        total += distance(here, color)
        here = INDEX[color]
    return total


def rearrange(program, start=0):
    """Reorder the program so that every move is as long as possible (greedy rule)."""
    remaining = {color: 0 for color in COLORS}
    for color in program:
        remaining[color] += 1
    here = start
    order = []
    for _ in range(len(program)):
        # Try the targets from the farthest (our own colour, 6) down to the nearest (1).
        for step in range(len(COLORS), 0, -1):
            color = COLORS[(here + step) % len(COLORS)]
            if remaining[color]:
                break
        remaining[color] -= 1
        order.append(color)
        here = INDEX[color]
    return "".join(order)


def part1(program):
    return travel(program)


def part2(program):
    return travel(rearrange(program))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day02.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    program = parse(path.read_text())
    print("Part 1:", part1(program))
    print("Part 2:", part2(program))
