"""Advent of Code 2026, day 12: Unfathomable Workshop."""

import heapq
import re
import sys
from collections import deque
from pathlib import Path

ROOT = "T"
EXPANSIONS = 8

# The four doorways of a room, in this order: top, right, bottom, left.
TOP, RIGHT, BOTTOM, LEFT = range(4)
STEPS = ((-1, 0), (0, 1), (1, 0), (0, -1))


def parse(text):
    """Map each room name to (template, plan), two lists of strings.

    The template is the square grid of room names used in recursive mode,
    the plan the square grid of walls and floors used in mundane mode.
    """
    rooms = {}
    for name, body in re.findall(r'Room "(.)":\s*\n(.*?)(?=Room "|\Z)', text, re.S):
        lines = [line.strip() for line in body.splitlines() if line.strip()]
        n = len(lines) // 2
        rooms[name] = (lines[:n], lines[n:])
    return rooms


def door_cells(n):
    """Coordinates of the four doorways of an n x n plan (top, right, bottom, left)."""
    m = n // 2
    return [(0, m), (m, n - 1), (n - 1, m), (m, 0)]


def bfs(plan, start):
    """Fewest steps from start to every floor cell of a plan."""
    n = len(plan)
    dist = {start: 0}
    queue = deque([start])
    while queue:
        r, c = queue.popleft()
        for dr, dc in STEPS:
            nxt = (r + dr, c + dc)
            if 0 <= nxt[0] < n and 0 <= nxt[1] < n and plan[nxt[0]][nxt[1]] == "." and nxt not in dist:
                dist[nxt] = dist[(r, c)] + 1
                queue.append(nxt)
    return dist


def mundane(plan):
    """4 x 4 table of fewest steps between the doorways of a plan (None: no path)."""
    n = len(plan)
    doors = door_cells(n)
    # Adjacent rooms only meet if every wall opens exactly in its middle.
    openings = {(r, c) for r in range(n) for c in range(n)
                if plan[r][c] == "." and (r in (0, n - 1) or c in (0, n - 1))}
    if n % 2 == 0 or openings != set(doors):
        raise ValueError("each outer wall must open in its middle, and only there")
    table = []
    for a in doors:
        dist = bfs(plan, a)
        table.append([dist.get(b) for b in doors])
    return table


def gadget_graph(template, tables):
    """Weighted graph whose nodes are the doorways (row, col, door) of every
    room of a template, each room being reduced to its table of distances."""
    n = len(template)
    graph = {}

    def link(a, b, w):
        graph.setdefault(a, []).append((b, w))
        graph.setdefault(b, []).append((a, w))

    for r in range(n):
        for c in range(n):
            table = tables[template[r][c]]
            for i in range(4):
                for j in range(i + 1, 4):
                    if table[i][j] is not None:
                        link((r, c, i), (r, c, j), table[i][j])
            # One step through the wall shared with the neighbour.
            if c + 1 < n:
                link((r, c, RIGHT), (r, c + 1, LEFT), 1)
            if r + 1 < n:
                link((r, c, BOTTOM), (r + 1, c, TOP), 1)
    return graph


def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        for v, w in graph.get(u, ()):
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(heap, (d + w, v))
    return dist


def outer_doors(n):
    """Every doorway on the outer walls of an n x n template, with the middle
    ones (the doorways of the whole block) listed apart, top, right, bottom, left."""
    m = n // 2
    middle = [(0, m, TOP), (m, n - 1, RIGHT), (n - 1, m, BOTTOM), (m, 0, LEFT)]
    others = []
    for i in range(n):
        if i != m:
            others += [(0, i, TOP), (i, n - 1, RIGHT), (n - 1, i, BOTTOM), (i, 0, LEFT)]
    return middle, others


def check_dead_ends(graph, middle, others):
    """The method relies on this: an outer doorway that is not in the middle
    of its wall leads to no other outer doorway, so it is a dead end."""
    outer = set(middle) | set(others)
    for door in others:
        seen, stack = {door}, [door]
        while stack:
            for v, _ in graph.get(stack.pop(), ()):
                if v not in seen:
                    if v in outer:
                        raise ValueError(f"doorway {door} is not a dead end")
                    seen.add(v)
                    stack.append(v)


def expand(rooms, tables):
    """Tables of the rooms one level up: each room becomes a block made of its
    template, whose doorways are those in the middle of its outer walls."""
    new = {}
    for name, (template, _) in rooms.items():
        graph = gadget_graph(template, tables)
        middle, others = outer_doors(len(template))
        check_dead_ends(graph, middle, others)
        table = []
        for a in middle:
            dist = dijkstra(graph, a)
            table.append([dist.get(b) for b in middle])
        new[name] = table
    return new


def crossing(rooms, expansions, root=ROOT):
    """Fewest steps from the left wall to the right wall of the whole workshop."""
    tables = {name: mundane(plan) for name, (_, plan) in rooms.items()}
    # The root template, deployed in mundane mode, is one expansion of the plans;
    # each recursive expansion adds one more level.
    for _ in range(expansions + 1):
        tables = expand(rooms, tables)
    return tables[root][LEFT][RIGHT]


def part1(rooms):
    return crossing(rooms, EXPANSIONS)


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parents[2] / "inputs" / "day12.txt"
    rooms = parse(path.read_text())
    print("Part 1:", part1(rooms))


if __name__ == "__main__":
    main()
