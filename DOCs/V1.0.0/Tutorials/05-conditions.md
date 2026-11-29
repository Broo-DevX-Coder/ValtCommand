# Conditions with IF and ELSE

Skip this if you already know boolean expressions.

## Goal

Choose a branch using a boolean condition.

## Prerequisites

Boolean expressions. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

Write `IF condition THEN`, then the statements for the true case, optionally `ELSE THEN` and its statements, and finish the whole conditional with `END`. The condition must have type `bool`; comparisons such as `GET temperature > 25` produce booleans. Branches have their own local scope. Indentation helps humans read the blocks, but `END` marks where a block finishes.

## Runnable example

```vlt
SET temperature<int> = 30
IF GET temperature > 25 THEN
    CALL println value<str>:"warm" END
ELSE THEN
    CALL println value<str>:"cool" END
END
```

**Expected output** (standard output):
```text
warm
```

**Run it:** Run `valtc --file condition.vlt`.

## Common mistakes

- Leaving out `THEN` or the final `END` makes the block incomplete and causes a syntax error.
- A number such as `1` is not a condition; compare values to make a boolean.

## Next lesson

[06 Loops](06-loops.md)

## Going deeper (optional)

[Full reference: statements.md](../Language-references/statements.md)
