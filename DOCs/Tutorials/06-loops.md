# Repeat work with loops

Skip this if you already know how to repeat a block with a condition or counter.

## Goal

Use both `WHILE` and `FOR` loops.

## Prerequisites

Lessons 03–05, or familiarity with variables and boolean conditions.

## How it works

`WHILE condition THEN ... END` checks its boolean condition before each iteration. Change a value used by the condition so the loop eventually finishes. A `FOR` loop has three expressions separated by semicolons: `FOR initializer; condition; update THEN ... END`. It evaluates the initializer once, checks the condition, runs the body, performs the update, then checks again. In the header, the initializer can declare a typed variable. That variable belongs to the loop scope and is not available after the loop.

Both loop conditions must be boolean. `BREAK` exits the innermost active loop, and `CONTINUE` skips the remaining body; in a `FOR`, the update still runs after `CONTINUE`. Use these controls only inside loop bodies. Their behavior outside a loop is an unusual V1.0.0 limitation covered in lesson 10.

The example uses `WHILE` to count to two, then `FOR` to count to three. It prints the loop variable from inside each body.

## Runnable example

```vlt
SET count<int> = 1
WHILE GET count <= 2 THEN
    CALL println value<int>:GET count END
    SET count = GET count + 1
END
FOR SET i<int> = 0; GET i < 3; SET i = GET i + 1 THEN
    IF GET i == 1 THEN
        CONTINUE
    END
    CALL println value<int>:GET i END
END
```

**Expected output — Standard output:**
```text
1
2
0
2
```

**What each line does**

- Lines 1–5 declare and update the `WHILE` counter until it reaches 3.
- Line 6 declares `i`, checks `i < 3`, and gives the update expression.
- Lines 7–9 skip the iteration where `i` is 1, then print other values.
- Line 10 closes the `FOR` loop.

**Run it:** Save as `loop.vlt` and run `valtc --file loop.vlt`.

## Common mistakes

- Missing a semicolon or one of the three FOR expressions makes the header invalid.
- A loop that never changes its controlling value can run forever.
- A numeric condition such as `GET i` is a type error; compare it to produce a boolean.

## Next lesson

[Functions](07-functions.md)

## Going deeper (optional)

[Loops reference](../Language-references/loops.md)
