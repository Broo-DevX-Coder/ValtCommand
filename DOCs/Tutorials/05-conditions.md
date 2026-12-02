# Conditions with IF and ELSE

Skip this if you already know how boolean conditions select branches.

## Goal

Choose one block of code using a comparison.

## Prerequisites

Lessons 02–04, or familiarity with boolean expressions.

## How it works

An `IF` statement has the form `IF condition THEN statements END`. The condition must have type `bool`; comparisons such as `GET score >= 90` produce a boolean. To add an alternative, use `ELSE THEN statements END` before the final `END` that closes the whole IF. Indentation is for readability; the `END` keywords determine where blocks close.

For several cases, ValtCommand does not use a special `ELSE IF` token. Put another `IF` inside the `ELSE THEN` block and close both blocks with `END`. Each branch has a child scope. A variable declared inside a branch is local to that branch and cannot be read after the conditional. A variable declared before the IF can be assigned from a branch and read afterward.

This example prints a grade using a nested IF chain. It declares the score before the branches, so the branch conditions can all read the same value.

## Runnable example

```vlt
SET score<int> = 82
IF GET score >= 90 THEN
    CALL println value<str>:"A" END
ELSE THEN
    IF GET score >= 70 THEN
        CALL println value<str>:"B" END
    ELSE THEN
        CALL println value<str>:"Keep practicing" END
    END
END
```

**Expected output — Standard output:**
```text
B
```

**What each line does**

- Line 1 creates the score outside either branch.
- Lines 2–3 test and print the first case.
- Lines 4–9 contain the nested IF and its alternative.
- Line 10 closes the outer IF.

**Run it:** Save as `condition.vlt` and run `valtc --file condition.vlt`.

## Common mistakes

- Forgetting `THEN` or an `END` leaves the statement incomplete and causes a `SyntaxError`.
- `IF 1 THEN` is invalid because an integer is not a boolean condition.
- A name declared only inside a branch is out of scope after that branch; declare it before the IF if you need it later.

## Next lesson

[Loops](06-loops.md)

## Going deeper (optional)

[Statements reference](../Language-references/statements.md)
