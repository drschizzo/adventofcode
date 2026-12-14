"""Advent of Code 2026, day 10: Icy Expanse."""

import heapq
import sys
from collections import deque
from functools import cache
from math import prod
from pathlib import Path

WALL, ROBOT, SHELTER = "#", "@", "S"
STEPS = ((-1, 0), (1, 0), (0, -1), (0, 1))  # up, down, left, right


def parse(text):
    """The regions, each a list of rows. Regions are separated by blank lines."""
    return [block.split("\n") for block in text.strip().split("\n\n")]


def find(region, tile):
    """The (row, column) of every occurrence of `tile`, in reading order."""
    return [(r, c) for r, row in enumerate(region) for c, t in enumerate(row) if t == tile]


def distances(region, *starts):
    """Breadth-first search: the fewest moves from the nearest of `starts` to
    every reachable tile.

    Other robots are ignored: they are not obstacles for the count (see `fewest_moves`).
    """
    dist = {start: 0 for start in starts}
    queue = deque(starts)
    while queue:
        r, c = queue.popleft()
        for dr, dc in STEPS:
            nxt = (r + dr, c + dc)
            if (0 <= nxt[0] < len(region) and 0 <= nxt[1] < len(region[nxt[0]])
                    and region[nxt[0]][nxt[1]] != WALL and nxt not in dist):
                dist[nxt] = dist[r, c] + 1
                queue.append(nxt)
    return dist


def fewest_moves(region):
    """The fewest instructions that put every robot on its own shelter.

    Robots are interchangeable, so this is an assignment problem: give each
    robot a distinct shelter so that the sum of the distances is smallest.
    When the chosen paths cross, the robots can exchange their roles where
    they meet, which keeps the total unchanged; collisions never cost more.

    Robots are handled one after the other; `used` is a bit mask of the
    shelters already taken. There are at most 2^shelters masks per robot.
    """
    robots, shelters = find(region, ROBOT), find(region, SHELTER)
    if len(shelters) < len(robots):
        raise ValueError("fewer shelters than robots")
    cost = [[distances(region, robot).get(s) for s in shelters] for robot in robots]

    @cache
    def best(i, used):
        if i == len(robots):
            return 0
        options = [cost[i][j] + best(i + 1, used | 1 << j)
                   for j in range(len(shelters))
                   if not used >> j & 1 and cost[i][j] is not None]
        return min(options, default=float("inf"))

    total = best(0, 0)
    if total == float("inf"):
        raise ValueError("some robot cannot reach a free shelter")
    return total


def step(region, tile, move):
    """Where a robot on `tile` ends up after one instruction: the next tile,
    or the same one if a crystal is in the way."""
    r, c = tile[0] + move[0], tile[1] + move[1]
    return tile if region[r][c] == WALL else (r, c)


def broadcast_moves(region):
    """The fewest broadcast instructions that put every robot on a shelter.

    A state is the tuple of all robot positions; an instruction moves the whole
    tuple at once. We search this space with A*: states are explored by
    increasing `instructions so far + estimate of what remains`. The estimate
    is the largest distance between a robot and its nearest shelter. One
    instruction brings each robot at most one tile closer, so the estimate
    never exceeds the true remaining count, and the first finished state taken
    from the queue is an optimal one.

    The robots must not be able to meet: each one has to be alone in its part
    of the region, which is the case in the puzzle.
    """
    robots = tuple(find(region, ROBOT))
    remaining = []
    for robot in robots:
        reachable = distances(region, robot)
        if sum(region[r][c] == ROBOT for r, c in reachable) > 1:
            raise ValueError("two robots share a part of the region")
        shelters = [tile for tile in reachable if region[tile[0]][tile[1]] == SHELTER]
        if not shelters:
            raise ValueError("some robot cannot reach a shelter")
        remaining.append(distances(region, *shelters))

    def estimate(state):
        return max((remaining[i][tile] for i, tile in enumerate(state)), default=0)

    best = {robots: 0}
    queue = [(estimate(robots), 0, robots)]
    while queue:
        _, count, state = heapq.heappop(queue)
        if count > best[state]:
            continue  # a shorter way to this state was found after it was queued
        if estimate(state) == 0:
            return count
        for move in STEPS:
            following = tuple(step(region, tile, move) for tile in state)
            if count + 1 < best.get(following, count + 2):
                best[following] = count + 1
                heapq.heappush(queue, (count + 1 + estimate(following), count + 1, following))
    raise ValueError("no instruction sequence puts every robot on a shelter")


def part1(regions):
    return prod(fewest_moves(region) for region in regions)


def part2(regions):
    return prod(broadcast_moves(region) for region in regions)


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parents[2] / "inputs" / "day10.txt"
    regions = parse(path.read_text())
    print("Part 1:", part1(regions))
    print("Part 2:", part2(regions))


if __name__ == "__main__":
    main()
