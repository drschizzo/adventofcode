import random
import unittest
from fractions import Fraction
from pathlib import Path

from days.day07.solution import equation, locate, parse, part1, part2, show, solve

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())
EXAMPLE2 = parse((Path(__file__).parent / "example2.txt").read_text())


class Day07(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(len(EXAMPLE), 8)
        self.assertEqual(EXAMPLE[0], ("A", ("at", 10606, 13707)))
        self.assertEqual(EXAMPLE[2], ("C", ("from", -91, 60, "D")))
        self.assertEqual(EXAMPLE[5], ("SHOVEL", ("between", "F", "C")))
        self.assertEqual(parse("Z is at -3,0"), [("Z", ("at", -3, 0))])

    def test_parse_errors(self):
        for text in ("A is at 1", "A is 1,2 from B", "a is at 1,2", "A is between B", "A is near B"):
            with self.assertRaises(ValueError, msg=text):
                parse(text)

    def test_example(self):
        known = locate(EXAMPLE)
        self.assertEqual(show(known["B"]), "10623,13546")
        self.assertEqual(show(known["D"]), "10501,13717")
        self.assertEqual(show(known["C"]), "10410,13777")
        self.assertEqual(part1(EXAMPLE), "10185,13797")
        self.assertNotIn("G", known)  # G is placed from H, which is never described

    def test_order_does_not_matter(self):
        rng = random.Random(7)
        for _ in range(20):
            shuffled = rng.sample(EXAMPLE, len(EXAMPLE))
            self.assertEqual(part1(shuffled), "10185,13797")

    def test_halfway_may_be_a_fraction(self):
        instructions = parse("A is at 0,0\nB is at 3,4\nM is between A and B")
        self.assertEqual(locate(instructions)["M"], (Fraction(3, 2), Fraction(2)))
        self.assertEqual(part1(instructions, "M"), "3/2,2")

    def test_several_descriptions(self):
        # Y has two descriptions: one leads nowhere (Q is never described), one works.
        text = "Y is +1,+1 from Q\nX is at 5,5\nY is +2,-1 from X\nS is between X and Y"
        self.assertEqual(part1(parse(text), "S"), "6,9/2")
        # Two descriptions that agree are accepted...
        self.assertEqual(part1(parse("A is at 1,1\nA is +0,+0 from B\nB is at 1,1"), "A"), "1,1")
        # ...two that disagree are refused.
        with self.assertRaises(ValueError):
            locate(parse("A is at 1,1\nA is +1,+0 from B\nB is at 1,1"))

    def test_cannot_be_located(self):
        for text in ("SHOVEL is +1,+1 from A",  # A is never described
                     "SHOVEL is between A and B\nA is +1,+0 from B\nB is -1,+0 from A",  # cycle
                     "A is at 1,2"):  # no SHOVEL at all
            with self.assertRaises(ValueError, msg=text):
                part1(parse(text))

    def test_long_chain(self):
        # A chain far deeper than Python's recursion limit.
        lines = ["N is at 0,0"] + [f"{'N' * (k + 1)} is +1,-1 from {'N' * k}" for k in range(1, 3000)]
        lines.append(f"SHOVEL is between N and {'N' * 3000}")
        self.assertEqual(part1(parse("\n".join(reversed(lines)))), "2999/2,-2999/2")


    def test_equation(self):
        self.assertEqual(equation("D", ("between", "E", "B")), ({"D": 2, "E": -1, "B": -1}, (0, 0)))
        self.assertEqual(equation("C", ("from", -91, 60, "D")), ({"C": 1, "D": -1}, (-91, 60)))
        self.assertEqual(equation("Z", ("between", "Y", "Y")), ({"Z": 2, "Y": -2}, (0, 0)))
        self.assertEqual(equation("A", ("from", 1, 0, "A")), ({}, (1, 0)))

    def test_example2(self):
        # Every instruction about X or Q has two unknowns: spreading is stuck...
        self.assertEqual(set(locate(EXAMPLE2)), {"A", "P"})
        # ...but X + Q = 2P and Q - X = (4, -2) together give X and Q.
        known = solve(EXAMPLE2)
        self.assertEqual({name: show(p) for name, p in known.items()},
                         {"A": "10,20", "P": "11,21", "X": "9,22", "Q": "13,20"})
        self.assertEqual(part2(EXAMPLE2), "9,22")

    def test_solve_agrees_with_locate(self):
        known = solve(EXAMPLE)
        self.assertEqual(known, locate(EXAMPLE))  # G and H stay unknown: one equation, two names

    def test_reading_backwards(self):
        # B is never described, but A is known and B is one step away from it.
        self.assertEqual(part2(parse("A is +1,+1 from B\nA is at 3,3"), "B"), "2,2")
        # The other end of a segment, from its middle and one end.
        self.assertEqual(part2(parse("M is between A and B\nM is at 5,5\nA is at 1,2"), "B"), "9,8")

    def test_contradiction_and_freedom(self):
        with self.assertRaises(ValueError):
            solve(parse("A is at 1,1\nB is at 3,3\nM is between A and B\nM is at 2,3"))
        solve(parse("A is at 1,1\nB is at 3,3\nM is between A and B\nM is at 2,2"))  # redundant, consistent
        with self.assertRaises(ValueError):
            part2(parse("X is between A and B\nA is at 0,0"))  # B is free, so X is too

    def test_random_systems(self):
        # Instructions written from a hidden map: whatever solve() determines
        # must be the true position, and it must determine at least what
        # locate() places.
        rng = random.Random(7)
        for _ in range(50):
            truth, lines = {}, []
            for index in range(12):
                name = chr(65 + index) * 2
                if index >= 2 and rng.random() < 0.5:
                    a, b = rng.sample(sorted(truth), 2)
                    truth[name] = tuple((truth[a][i] + truth[b][i]) / 2 for i in (0, 1))
                    lines.append(f"{name} is between {a} and {b}")
                else:
                    truth[name] = (Fraction(rng.randint(-50, 50)), Fraction(rng.randint(-50, 50)))
                    if rng.random() < 0.3:
                        lines.append(f"{name} is at {truth[name][0]},{truth[name][1]}")
            for _ in range(rng.randint(0, 8)):
                name, other = rng.sample(sorted(truth), 2)
                dx, dy = (truth[name][i] - truth[other][i] for i in (0, 1))
                if dx.denominator == dy.denominator == 1:
                    lines.append(f"{name} is {int(dx):+d},{int(dy):+d} from {other}")
            instructions = parse("\n".join(rng.sample(lines, len(lines))))
            known = solve(instructions)
            for name, position in known.items():
                self.assertEqual(position, truth[name])
            self.assertLessEqual(set(locate(instructions)), set(known))

if __name__ == "__main__":
    unittest.main()
