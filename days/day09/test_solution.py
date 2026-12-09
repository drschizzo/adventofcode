import unittest
from pathlib import Path

from days.day09.solution import (
    MOVES, SHAPES, Contradiction, candidates, deduce, fits, known_shapes, parse, part1, part2,
    print_time, render, repair, tighten,
)

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())

SMALL = parse("F-7\n|#|\nL-J")

LARGE = parse("""
..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........
""")


class Day09(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(len(EXAMPLE), 6)
        with self.assertRaises(ValueError):
            parse("..\n...")
        with self.assertRaises(ValueError):
            parse("..\n.x")

    def test_first_deductions(self):
        # The top-left corner can only be F, the tile left of the obstruction only 7.
        options = candidates(EXAMPLE)
        self.assertEqual({s for s in options[0, 0] if fits(options, (0, 0), s)}, {"F"})
        self.assertEqual({s for s in options[0, 2] if fits(options, (0, 2), s)}, {"7"})

    def test_example(self):
        self.assertEqual(render(EXAMPLE, deduce(EXAMPLE)),
                         ["F-7#F7", "L.....", "F..JF.", "L..7..", "F.....", "L-J#LJ"])
        self.assertEqual(part1(EXAMPLE), 290521)

    def test_small(self):
        self.assertEqual(part1(SMALL), 50104)

    def test_large(self):
        self.assertEqual(render(LARGE, deduce(LARGE)), [
            "F7F-.....7", "|||F..|L..", "..||FJL-..", "...LJF-..J", "L..7#L..-7",
            "F..JF-.F7|", "|F7#L..|||", "|||F...JLJ", "||||..---7", "LJLJL----J",
        ])
        self.assertEqual(part1(LARGE), 1853455)

    def test_position_factor(self):
        # The puzzle's bottom-right J of a board 26 tall and 3 wide.
        self.assertEqual(print_time({(25, 2): "J"}), 26338)

    def test_contradiction(self):
        # A lone damaged tile cannot link in two directions.
        with self.assertRaises(ValueError):
            deduce(parse("#.#"))
        with self.assertRaises(ValueError):
            deduce(parse("-"))


def loop_length(shapes):
    """Follow the links from one trace until back to it; the number of traces met."""
    start = cell = next(iter(shapes))
    previous, length = None, 0
    while True:
        length += 1
        steps = [(cell[0] + MOVES[d][0], cell[1] + MOVES[d][1]) for d in SHAPES[shapes[cell]]]
        previous, cell = cell, next(n for n in steps if n != previous)
        if cell == start:
            return length


class Day09Part2(unittest.TestCase):
    def test_example(self):
        self.assertEqual(render(EXAMPLE, repair(EXAMPLE)),
                         ["F-7#F7", "L7|FJ|", "FJLJFJ", "L7F7L7", "FJ|L7|", "L-J#LJ"])
        self.assertEqual(part2(EXAMPLE), 662985)

    def test_large(self):
        self.assertEqual(render(LARGE, repair(LARGE)), [
            "F7F-7F7F-7", "|||FJ||L7|", "||||FJL-J|", "|LJLJF---J", "L--7#L---7",
            "F--JF-7F7|", "|F7#L7||||", "|||F7|LJLJ", "|||||L---7", "LJLJL----J",
        ])
        self.assertEqual(part2(LARGE), 2663193)

    def test_small(self):
        # Already a single loop: nothing to repair.
        self.assertEqual(part2(SMALL), part1(SMALL))

    def test_guessing(self):
        # A blank 4 x 4 board has several single loops: the rules alone stall,
        # and the search has to try shapes. Whatever it picks must be one loop.
        board = parse("....\n....\n....\n....")
        options = candidates(board)
        tighten(options, list(options))
        self.assertTrue(any(len(shapes) > 1 for shapes in options.values()))
        shapes = known_shapes(repair(board))
        self.assertEqual(len(shapes), 16)
        self.assertEqual(loop_length(shapes), 16)

    def test_two_loops(self):
        # Each half is a closed loop on its own: no single loop is possible.
        with self.assertRaises(Contradiction):
            repair(parse("F7#F7\nLJ#LJ"))
        with self.assertRaises(Contradiction):
            repair(parse("....#....\n....#....\n"))


if __name__ == "__main__":
    unittest.main()
