# Short-circuit logic and limitations

Skip this if you already know boolean expressions.

## Goal

Understand when logical expressions skip their right side.

## Prerequisites

Boolean expressions. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

`&&` and `||` evaluate from left to right. If the left side of `&&` is `False`, the whole expression is already false, so the right side is skipped. If the left side of `||` is `True`, the whole expression is already true, so the right side is skipped. Both sides must still be valid expressions with boolean result types. V1.0.0 does not provide `IMPORT`, `int()`, `float()`, or `str()` conversion functions. Do not use `BREAK` or `CONTINUE` outside a loop.

## Runnable example

```vlt
CALL println value<bool>:False && (1 / 0 > 1) END
CALL println value<bool>:True || (1 / 0 > 1) END
```

**Expected output** (standard output):
```text
False
true
```

**Run it:** Run `valtc --file logic.vlt`.

## Common mistakes

- The skipped division does not error at runtime; changing the left side so the right side is needed makes division by zero fail.
- A boolean operator cannot combine an integer with a boolean; compare the integer first.

## Next lesson

[11 Debugger](11-debugger.md)

## Going deeper (optional)

[Full reference: limitations.md](../Language-references/limitations.md)
