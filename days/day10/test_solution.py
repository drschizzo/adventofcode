import unittest
from pathlib import Path

from days.day10.solution import broadcast_moves, fewest_moves, parse, part1, part2

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())


class Day10(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(len(EXAMPLE), 3)

    def test_regions(self):
        self.assertEqual([fewest_moves(region) for region in EXAMPLE], [28, 36, 48])

    def test_example(self):
        self.assertEqual(part1(EXAMPLE), 48384)

    def test_crossing(self):
        # The nearest shelter of the left robot lies behind the right robot:
        # the right one moves on to the far shelter instead, for the same total.
        self.assertEqual(fewest_moves(parse("########\n#@.@S.S#\n########")[0]), 6)

    def test_unreachable(self):
        with self.assertRaises(ValueError):
            fewest_moves(parse("#####\n#@#S#\n#####")[0])


class Day10Part2(unittest.TestCase):
    def test_regions(self):
        self.assertEqual([broadcast_moves(region) for region in EXAMPLE], [21, 16, 34])

    def test_example(self):
        self.assertEqual(part2(EXAMPLE), 21 * 16 * 34)

    def test_single_robot(self):
        # Alone, a robot needs no more than its distance to the shelter.
        for region in parse("#####\n#@..#\n##.##\n##S##\n#####\n\n#######\n#@.#..#\n#.##.##\n#...S.#\n#######"):
            self.assertEqual(broadcast_moves(region), fewest_moves(region))

    def test_impossible(self):
        # Left puts the first robot on its shelter and the second one against
        # its wall; right does the opposite. They are never sheltered together.
        with self.assertRaises(ValueError):
            broadcast_moves(parse("#####\n#S@##\n#####\n#@S##\n#####")[0])

    def test_no_robot(self):
        self.assertEqual(broadcast_moves(parse("###\n#S#\n###")[0]), 0)

    def test_shared_part(self):
        with self.assertRaises(ValueError):
            broadcast_moves(parse("######\n#@@SS#\n######")[0])


if __name__ == "__main__":
    unittest.main()
