"""Advent of Code 2026, day 7: Lava Flows."""

import re
import sys
from collections import deque
from fractions import Fraction
from pathlib import Path

TARGET = "SHOVEL"  # part 1
BURIED = "X"  # part 2: the barrel is under the X
ORIGIN = (Fraction(0), Fraction(0))

# The three kinds of instructions. A name is one or more capital letters.
AT = re.compile(r"([A-Z]+) is at (-?\d+),(-?\d+)")
FROM = re.compile(r"([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)")
BETWEEN = re.compile(r"([A-Z]+) is between ([A-Z]+) and ([A-Z]+)")


def parse(text):
    """Read the instructions as a list of (name, rule) pairs, in input order.

    A rule is a tuple whose first item tells its kind:
      ("at", x, y), ("from", dx, dy, other) or ("between", first, second).
    A name may be described by several instructions: they are all kept.
    """
    instructions = []
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        if m := AT.fullmatch(line):
            instructions.append((m[1], ("at", int(m[2]), int(m[3]))))
        elif m := FROM.fullmatch(line):
            instructions.append((m[1], ("from", int(m[2]), int(m[3]), m[4])))
        elif m := BETWEEN.fullmatch(line):
            instructions.append((m[1], ("between", m[2], m[3])))
        else:
            raise ValueError(f"malformed line {line!r}")
    return instructions


def needs(rule):
    """The names whose positions must be known before this rule can be applied."""
    kind = rule[0]
    if kind == "from":
        return {rule[3]}
    if kind == "between":
        return {rule[1], rule[2]}
    return set()


def apply(rule, known):
    """Position given by a rule, once the positions it needs are known.

    Positions are fractions, so that a halfway point is exact even when the
    two ends are an odd distance apart.
    """
    kind = rule[0]
    if kind == "at":
        return Fraction(rule[1]), Fraction(rule[2])
    if kind == "from":
        x, y = known[rule[3]]
        return x + rule[1], y + rule[2]
    (x1, y1), (x2, y2) = known[rule[1]], known[rule[2]]
    return (x1 + x2) / 2, (y1 + y2) / 2


def locate(instructions):
    """Position of every location that the instructions can place.

    The positions spread out from the locations given directly ("is at"):
    each time a location becomes known, the instructions that were waiting
    for it lose one missing name, and those that miss nothing more are
    applied. An instruction that needs a name never described, or that is
    caught in a cycle, simply never becomes ready.

    When a location is placed by several instructions, they must agree.
    """
    users = {}  # name -> indices of the instructions that need it
    missing = []  # number of needed names not known yet, per instruction
    ready = deque()
    for index, (name, rule) in enumerate(instructions):
        needed = needs(rule)
        missing.append(len(needed))
        for other in needed:
            users.setdefault(other, []).append(index)
        if not needed:
            ready.append(index)

    known = {}
    while ready:
        name, rule = instructions[ready.popleft()]
        position = apply(rule, known)
        if name in known:
            if known[name] != position:
                raise ValueError(f"{name} is placed at two different positions")
            continue
        known[name] = position
        for index in users.get(name, []):
            missing[index] -= 1
            if missing[index] == 0:
                ready.append(index)
    return known


def show(position):
    """Write a position as "x,y" (a fraction such as 7/2 if it is not whole)."""
    return ",".join(str(value) for value in position)


def equation(name, rule):
    """Write an instruction as a linear equation between positions.

    The left side maps names to coefficients, the right side is a constant
    position:   at:      name = (x, y)
                from:    name - other = (dx, dy)
                between: 2 * name - first - second = (0, 0)
    Coefficients of a name that appears twice are added up, and dropped if
    they cancel out.
    """
    kind = rule[0]
    if kind == "at":
        terms, constant = [(name, 1)], (rule[1], rule[2])
    elif kind == "from":
        terms, constant = [(name, 1), (rule[3], -1)], (rule[1], rule[2])
    else:
        terms, constant = [(name, 2), (rule[1], -1), (rule[2], -1)], (0, 0)
    left = {}
    for other, coefficient in terms:
        left[other] = left.get(other, 0) + Fraction(coefficient)
    left = {other: c for other, c in left.items() if c}
    return left, (Fraction(constant[0]), Fraction(constant[1]))


def subtract(left, right, factor, pivot_left, pivot_right):
    """The equation (left = right) minus `factor` times (pivot_left = pivot_right)."""
    left = dict(left)
    for name, coefficient in pivot_left.items():
        value = left.get(name, 0) - factor * coefficient
        if value:
            left[name] = value
        else:
            left.pop(name, None)
    right = (right[0] - factor * pivot_right[0], right[1] - factor * pivot_right[1])
    return left, right


def solve(instructions):
    """Position of every location that the instructions determine, by
    Gauss-Jordan elimination on all the equations at once.

    `pivots` maps a name to an equation in which that name has coefficient 1
    and no other pivot name appears. Each new equation is first rid of the
    pivot names it contains; what is left either reduces to 0 = 0 (it adds
    nothing), to 0 = something else (a contradiction), or gives a new pivot,
    which is then removed from the earlier pivot equations. At the end, a
    pivot whose equation holds no other name is determined; the others depend
    on names that the instructions leave free.
    """
    pivots = {}
    for name, rule in instructions:
        left, right = equation(name, rule)
        for other in [other for other in left if other in pivots]:
            left, right = subtract(left, right, left[other], *pivots[other])
        if not left:
            if right != ORIGIN:
                raise ValueError(f"the instruction for {name} contradicts the others")
            continue
        new = min(left)  # any name of the equation would do; min() is reproducible
        factor = left[new]
        left = {other: c / factor for other, c in left.items()}
        right = (right[0] / factor, right[1] / factor)
        for other, (pivot_left, pivot_right) in pivots.items():
            if new in pivot_left:
                pivots[other] = subtract(pivot_left, pivot_right, pivot_left[new], left, right)
        pivots[new] = (left, right)
    return {name: right for name, (left, right) in pivots.items() if len(left) == 1}


def part1(instructions, target=TARGET):
    known = locate(instructions)
    if target not in known:
        raise ValueError(f"{target} cannot be located")
    return show(known[target])


def part2(instructions, target=BURIED):
    known = solve(instructions)
    if target not in known:
        raise ValueError(f"{target} cannot be located")
    return show(known[target])


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day07.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    instructions = parse(path.read_text())
    print("Part 1:", part1(instructions))
    print("Part 2:", part2(instructions))
