"""Advent of Code 2026, day 5: Rhythmic Factory."""

import re
import sys
from pathlib import Path

PRESSES = 3  # part 1: at most three presses
LARGEST = 9999  # part 2: the screen shows at most four digits

# One pattern per kind of button. The operands are kept as strings: appending
# and replacing work on the digits of the displayed value, not on its size.
BUTTON = re.compile(r"\[(?:(\d+)|\*(\d+)|/(\d+)|(\d+)->(\d+)|(oct)|(bksp))\]")


def parse(text):
    """Turn the list of buttons into functions from a value to a value."""
    buttons = []
    position = 0
    for match in BUTTON.finditer(text):
        if text[position:match.start()].strip():
            raise ValueError(f"unexpected text {text[position:match.start()].strip()!r}")
        position = match.end()
        buttons.append(button(*match.groups()))
    if text[position:].strip():
        raise ValueError(f"unexpected text {text[position:].strip()!r}")
    return buttons


def button(digits, factor, divisor, old, new, octal, backspace):
    """Build the function of one button from the groups of BUTTON."""
    if digits is not None:
        # A 0 on the screen is replaced, so "0" then "3" gives 3, not 03.
        return lambda value: int(str(value) + digits) if value else int(digits)
    if factor is not None:
        return lambda value: value * int(factor)
    if divisor is not None:
        if int(divisor) == 0:
            raise ValueError("division by zero")
        return lambda value: value // int(divisor)
    if old is not None:
        # int() drops the leading zeros a replacement may create ("10", 1->0).
        return lambda value: int(str(value).replace(old, new))
    if octal is not None:
        return lambda value: int(format(value, "o"))
    return lambda value: value // 10  # bksp: 7 // 10 is 0, as the statement wants


def reachable(buttons, presses=None, largest=None):
    """Every value reachable from 0 with at most `presses` button presses.

    The values are explored press after press: `frontier` holds the values
    first reached with the previous press. A value already seen leads to the
    same values as before, so it is not explored again.

    presses=None allows any number of presses: the search stops when a press
    brings no new value. With `largest`, a button whose result would not fit
    on the screen does nothing; the value it leaves is already seen, so that
    result is simply dropped. Without either limit the search may never end:
    a [9] button alone makes 9, 99, 999... forever.
    """
    seen = {0}
    frontier = {0}
    done = 0
    while frontier and (presses is None or done < presses):
        results = {press(value) for value in frontier for press in buttons}
        if largest is not None:
            results = {value for value in results if value <= largest}
        frontier = results - seen
        seen |= frontier
        done += 1
    return seen


def part1(buttons):
    return sum(reachable(buttons, presses=PRESSES))


def part2(buttons):
    return sum(reachable(buttons, largest=LARGEST))


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[2] / "inputs" / "day05.txt"
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default
    buttons = parse(path.read_text())
    print("Part 1:", part1(buttons))
    print("Part 2:", part2(buttons))
