"""Advent of Code 2026, day 6: Obscured Airfield."""

import sys
from collections import deque
from math import isqrt
from pathlib import Path

INSIDE = 4  # a light that is not on the border of a grid has four neighbours
CORNER = 2  # a corner light has two

# Part 2: where lights 1, 2 and 3 must go, and the light whose place we want.
ANCHORS = {1: (47, 30), 2: (29, 59), 3: (56, 35)}
WANTED = 2026

# The eight ways to turn or flip a square, as functions of a position (x, y):
# four rotations, then the same four after a flip that swaps x and y.
SYMMETRIES = [
    lambda x, y: (x, y),
    lambda x, y: (-y, x),
    lambda x, y: (-x, -y),
    lambda x, y: (y, -x),
    lambda x, y: (y, x),
    lambda x, y: (-x, y),
    lambda x, y: (-y, -x),
    lambda x, y: (x, -y),
]


def parse(text):
    """Map each light to the set of lights it is wired to.

    A wire is listed once, under either of its two lights, so it is recorded
    in both directions.
    """
    wires = {}
    for line in text.split():
        light, dash, others = line.partition("-")
        if not dash or not others:
            raise ValueError(f"malformed line {line!r}")
        for other in others.split(","):
            a, b = int(light), int(other)
            if a == b:
                raise ValueError(f"light {a} is wired to itself")
            wires.setdefault(a, set()).add(b)
            wires.setdefault(b, set()).add(a)
    return wires


def rings(wires):
    """Peel the grid like an onion: its border, then the border of what is left...

    A light is on the border when it has fewer than four neighbours among the
    lights that are left. Removing a ring only changes the number of neighbours
    of the lights next to it, so the next ring is looked for there.
    """
    neighbours = {light: len(others) for light, others in wires.items()}
    left = set(wires)
    ring = {light for light in left if neighbours[light] < INSIDE}
    peeled = []
    while ring:
        peeled.append(ring)
        left -= ring
        touched = set()
        for light in ring:
            for other in wires[light]:
                if other in left:
                    neighbours[other] -= 1
                    touched.add(other)
        ring = {light for light in touched if neighbours[light] < INSIDE}
    if left:
        raise ValueError(f"{len(left)} lights are never on a border: not a grid")
    return peeled


def distances(wires, start):
    """Number of wires on the shortest path from `start` to every light."""
    distance = {start: 0}
    queue = deque([start])
    while queue:
        light = queue.popleft()
        for other in wires[light]:
            if other not in distance:
                distance[other] = distance[light] + 1
                queue.append(other)
    return distance


def layout(wires):
    """Give each light a position (x, y), 0 <= x, y < n, in one of the eight
    orientations of the grid.

    Corner a is put at (0, 0) and a neighbouring corner b at (n - 1, 0). In a
    grid the shortest path from (0, 0) to (x, y) takes x + y wires, and the one
    from (n - 1, 0) takes (n - 1 - x) + y: the two distances give x and y.
    """
    n = isqrt(len(wires))
    if n * n != len(wires):
        raise ValueError(f"{len(wires)} lights cannot form a square")
    if n == 1:
        return {light: (0, 0) for light in wires}
    corners = sorted(light for light, others in wires.items() if len(others) == CORNER)
    if len(corners) != 4:
        raise ValueError(f"{len(corners)} corners instead of 4")
    a = corners[0]
    from_a = distances(wires, a)
    b = next((c for c in corners if from_a.get(c) == n - 1), None)
    if b is None:
        raise ValueError(f"no corner {n - 1} wires away from corner {a}")
    from_b = distances(wires, b)
    position = {}
    for light in wires:
        if light not in from_a:
            raise ValueError(f"light {light} is not connected to the others")
        da, db = from_a[light], from_b[light]
        position[light] = ((da - db + n - 1) // 2, (da + db - n + 1) // 2)
    # Check the result: one light on each of the n * n places, every wire
    # between two neighbouring places, and as many wires as a grid has.
    if set(position.values()) != {(x, y) for x in range(n) for y in range(n)}:
        raise ValueError("the lights do not fill the square: not a grid")
    if sum(map(len, wires.values())) != 2 * 2 * n * (n - 1):
        raise ValueError("wrong number of wires for a grid")
    for light, others in wires.items():
        x, y = position[light]
        for other in others:
            ox, oy = position[other]
            if abs(x - ox) + abs(y - oy) != 1:
                raise ValueError(f"wire {light}-{other} is not between neighbours")
    return position


def orient(position, anchors):
    """Turn, flip and shift the positions so that each anchored light lands on
    its target. Exactly one of the eight orientations must fit.
    """
    fitting = []
    first, (fx, fy) = next(iter(anchors.items()))
    for turn in SYMMETRIES:
        turned = {light: turn(x, y) for light, (x, y) in position.items()}
        # The shift that puts the first anchored light on its target...
        dx, dy = fx - turned[first][0], fy - turned[first][1]
        moved = {light: (x + dx, y + dy) for light, (x, y) in turned.items()}
        # ...must put the other anchored lights on theirs too.
        if all(moved[light] == target for light, target in anchors.items()):
            fitting.append(moved)
    if len(fitting) != 1:
        raise ValueError(f"{len(fitting)} orientations fit the anchors instead of 1")
    return fitting[0]


def part1(wires):
    peeled = rings(wires)
    centre = peeled[-1] if peeled else set()
    if len(centre) != 1:
        raise ValueError(f"no single light in the middle: {sorted(centre)}")
    return next(iter(centre))


def part2(wires, anchors=ANCHORS, wanted=WANTED):
    x, y = orient(layout(wires), anchors)[wanted]
    return f"{x},{y}"


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day06.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    wires = parse(path.read_text())
    print("Part 1:", part1(wires))
    print("Part 2:", part2(wires))
