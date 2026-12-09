"""Advent of Code 2026, day 9: Peaceful Parlor."""

import sys
from collections import deque
from pathlib import Path

# The directions each trace connects to: North, East, South, West.
SHAPES = {"|": "NS", "-": "EW", "F": "ES", "7": "SW", "L": "NE", "J": "NW"}
PRINT_TIME = {"|": 2, "-": 3, "F": 5, "7": 7, "L": 11, "J": 13}
MOVES = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}
OPPOSITE = {"N": "S", "E": "W", "S": "N", "W": "E"}
DAMAGED, OBSTRUCTION = ".", "#"


def parse(text):
    """The board as a list of rows, all of the same width."""
    rows = text.split()
    if not rows or any(len(row) != len(rows[0]) for row in rows):
        raise ValueError("the board must be a non-empty rectangle")
    allowed = set(SHAPES) | {DAMAGED, OBSTRUCTION}
    for r, row in enumerate(rows):
        for c, tile in enumerate(row):
            if tile not in allowed:
                raise ValueError(f"unknown tile {tile!r} at row {r}, column {c}")
    return rows


def candidates(board):
    """For every trace, the set of shapes it may still have.

    A known trace has one shape, a damaged trace may have any of the six.
    Obstructions are left out: no trace can connect to them, nor to the
    outside of the board.
    """
    options = {}
    for r, row in enumerate(board):
        for c, tile in enumerate(row):
            if tile == DAMAGED:
                options[r, c] = set(SHAPES)
            elif tile in SHAPES:
                options[r, c] = {tile}
    return options


def link_states(options, cell, direction):
    """Whether the link from `cell` towards `direction` may exist, seen from the
    other side: {True}, {False} or {True, False}.

    Links go both ways, so a neighbour links back to `cell` exactly when one of
    its shapes points in the opposite direction.
    """
    dr, dc = MOVES[direction]
    neighbour = options.get((cell[0] + dr, cell[1] + dc))
    if neighbour is None:  # obstruction or outside the board
        return {False}
    return {OPPOSITE[direction] in SHAPES[shape] for shape in neighbour}


def fits(options, cell, shape):
    """A shape fits if, in every direction, its neighbour allows it to link
    there when the shape points there, and not to link otherwise."""
    return all((d in SHAPES[shape]) in link_states(options, cell, d) for d in MOVES)


class Contradiction(ValueError):
    """No shape is left for some trace: the board cannot be repaired."""


def propagate(options, queue):
    """Remove every shape that cannot fit, until nothing changes.

    Removing a shape from a cell can only affect its four neighbours, so a
    queue holds the cells left to check: at first the cells given, later only
    the neighbours of a cell that lost a shape. `options` is changed in place.
    """
    queue = deque(queue)
    queued = set(queue)
    while queue:
        cell = queue.popleft()
        queued.discard(cell)
        kept = {shape for shape in options[cell] if fits(options, cell, shape)}
        if kept == options[cell]:
            continue
        if not kept:
            raise Contradiction(f"no shape fits the trace at row {cell[0]}, column {cell[1]}")
        options[cell] = kept
        for neighbour in neighbours(options, cell):
            if neighbour not in queued:
                queue.append(neighbour)
                queued.add(neighbour)
    return options


def neighbours(options, cell):
    """The traces next to `cell`."""
    for dr, dc in MOVES.values():
        neighbour = (cell[0] + dr, cell[1] + dc)
        if neighbour in options:
            yield neighbour


def deduce(board):
    """Part 1: every shape that the neighbours rule out, and nothing more."""
    options = candidates(board)
    return propagate(options, options)


def sure_links(options, cell):
    """The directions that every remaining shape of `cell` connects to."""
    return [d for d in MOVES if all(d in SHAPES[shape] for shape in options[cell])]


def chains(options):
    """The groups of traces joined by sure links, each with its open ends.

    Since a trace has at most two links, a group is either a chain, with two
    ends that still miss a link (a lone trace is its own two ends), or a
    closed loop, with no end.
    """
    seen = set()
    for start in options:
        if start in seen:
            continue
        seen.add(start)
        group, stack, ends = [start], [start], []
        while stack:
            cell = stack.pop()
            links = sure_links(options, cell)
            ends += [cell] * (2 - len(links))
            for d in links:
                dr, dc = MOVES[d]
                nxt = (cell[0] + dr, cell[1] + dc)
                if nxt not in seen:
                    seen.add(nxt)
                    group.append(nxt)
                    stack.append(nxt)
        yield group, ends


def forbid_small_loops(options):
    """Part 2: the traces form one loop, so no smaller loop may close.

    When the two ends of a chain are neighbours, linking them would close a
    loop; unless that chain already holds every trace, the link is ruled out
    on both sides. Returns the cells that lost shapes.
    """
    changed = []
    for group, ends in chains(options):
        if len(group) == len(options):
            break  # one chain through every trace: closing it is the answer
        if not ends:
            raise Contradiction(f"a loop of {len(group)} traces closes without the others")
        a, b = ends
        for d, (dr, dc) in MOVES.items():
            if (a[0] + dr, a[1] + dc) == b:
                for cell, direction in ((a, d), (b, OPPOSITE[d])):
                    kept = {shape for shape in options[cell] if direction not in SHAPES[shape]}
                    if not kept:
                        raise Contradiction(f"the trace at row {cell[0]}, column {cell[1]} must close a loop")
                    if kept != options[cell]:
                        options[cell] = kept
                        changed.append(cell)
    return changed


def repair(board):
    """Part 2: the shapes that join every trace into a single closed loop."""
    options = candidates(board)
    return solve(options, list(options))


def tighten(options, queue):
    """Apply both rules in turn until neither removes anything."""
    while True:
        propagate(options, queue)
        changed = forbid_small_loops(options)
        if not changed:
            return options
        queue = changed + [n for cell in changed for n in neighbours(options, cell)]


def solve(options, queue):
    """Tighten; if some shapes are still open, try each shape of the most
    constrained trace in turn, and undo the attempt if it leads to a
    contradiction (backtracking)."""
    tighten(options, queue)
    undecided = [cell for cell, shapes in options.items() if len(shapes) > 1]
    if not undecided:
        return options
    cell = min(undecided, key=lambda c: len(options[c]))
    for shape in sorted(options[cell]):
        trial = {c: set(shapes) for c, shapes in options.items()}
        trial[cell] = {shape}
        try:
            return solve(trial, [cell, *neighbours(trial, cell)])
        except Contradiction:
            pass
    raise Contradiction(f"no shape of the trace at row {cell[0]}, column {cell[1]} leads to a single loop")


def known_shapes(options):
    """The cells whose shape is certain, with that shape."""
    return {cell: next(iter(shapes)) for cell, shapes in options.items() if len(shapes) == 1}


def render(board, options):
    """The board with every deduced shape written in place."""
    known = known_shapes(options)
    return [
        "".join(known.get((r, c), tile) for c, tile in enumerate(row))
        for r, row in enumerate(board)
    ]


def print_time(shapes):
    """Base print time times the position factor 1 + row + 1000 * column."""
    return sum(PRINT_TIME[shape] * (1 + r + 1000 * c) for (r, c), shape in shapes.items())


def part1(board):
    return print_time(known_shapes(deduce(board)))


def part2(board):
    return print_time(known_shapes(repair(board)))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day09.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    board = parse(path.read_text())
    print("Part 1:", part1(board))
    print("Part 2:", part2(board))
