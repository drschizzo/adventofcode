import unittest
from pathlib import Path

import random

from days.day08.solution import extend, letter_at, parse, part1, part2, password, source, step_of

EXAMPLE = parse((Path(__file__).parent / "example.txt").read_text())

# The string after each step of the example, as printed in the puzzle.
STEPS = [
    "abcde",
    "abcdea",
    "abcdeacb",
    "abcdeacbedc",
    "abcdeacbedccaed",
    "abcdeacbedccaedebcae",
    "abcdeacbedccaedebcaecdebca",
    "abcdeacbedccaedebcaecdebcaaccdebc",
    "abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb",
    "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde",
    "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd",
    "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc",
]


class Day08(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(EXAMPLE, ("abcde", 60, 8))
        with self.assertRaises(ValueError):
            parse("Seed: abc\nPassword start: 3")

    def test_steps(self):
        # extend() stops after the first step that reaches the requested size.
        for before, after in zip(STEPS, STEPS[1:]):
            self.assertEqual(extend("abcde", len(before) + 1), after)
        self.assertEqual(extend("abcde", 3), "abcde")  # already long enough

    def test_length_formula(self):
        # After k steps, the string holds len(seed) + k(k + 1)/2 letters.
        for k, text in enumerate(STEPS):
            self.assertEqual(len(text), 5 + k * (k + 1) // 2)

    def test_example(self):
        self.assertEqual(part1(*EXAMPLE), "dceacbed")
        self.assertEqual(password("abcde", 1, 5), "abcde")
        self.assertEqual(password("abcde", 71, 1), "c")  # the last letter after step 11
        self.assertEqual(password("abcde", 4, 0), "")

    def test_short_seeds(self):
        # ab -> aba -> abaab -> abaabbaa: a seed of two letters is always enough.
        self.assertEqual(extend("ab", 8), "abaabbaa")
        with self.assertRaises(ValueError):
            extend("a", 3)  # step 2 needs letters 2 and 3, the string has 2
        self.assertEqual(extend("a", 2), "aa")

    def test_bad_start(self):
        with self.assertRaises(ValueError):
            password("abcde", 0, 3)

    def test_step_of(self):
        # Positions 61 to 71 of the example were added by step 11, 51 to 60 by step 10.
        self.assertEqual([step_of(5, p) for p in (6, 7, 8, 9, 50, 51, 60, 61, 71, 72)],
                         [1, 2, 2, 3, 9, 10, 10, 11, 11, 12])

    def test_source(self):
        # The paths worked out on the explanation page.
        self.assertEqual(source(5, 60), 10)
        self.assertEqual(source(5, 10), 4)
        self.assertEqual(source(5, 6), 1)

    def test_letter_at_agrees_with_extend(self):
        rng = random.Random(8)
        for seed in ("ab", "abcde", "nvwdq", "".join(rng.choice("xyz") for _ in range(30))):
            text = extend(seed, 5000)
            for position in range(1, len(text) + 1):
                self.assertEqual(letter_at(seed, position), text[position - 1])

    def test_part2(self):
        self.assertEqual(part2(*EXAMPLE), "edebcaac")
        self.assertEqual(part2(*EXAMPLE, offset=0), part1(*EXAMPLE))

    def test_letter_at_errors(self):
        self.assertEqual(letter_at("a", 2), "a")
        for seed, position in (("a", 3), ("ab", 0)):
            with self.assertRaises(ValueError):
                letter_at(seed, position)


if __name__ == "__main__":
    unittest.main()
