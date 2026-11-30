# Short-circuit logic and known limitations

Skip this if you already know how boolean short-circuit evaluation works.

## Goal

See when `&&` and `||` skip work, then recognize important V1.0.0 limits.

## Prerequisites

Lessons 02–04, or familiarity with boolean values and expressions.

## How it works

Logical AND is `&&`, OR is `||`, and NOT is `!`. Both operands of `&&` and `||` must have boolean type, but evaluation is short-circuited from left to right. If the left side of `False && right` is false, the right side is not evaluated. If the left side of `True || right` is true, the right side is not evaluated. This can skip a function call and its side effect, not just a calculation. The semantic analyzer still checks that the whole expression is well-typed.

The example calls `rhs` only when its result is needed. The `SIDE_EFFECT` line would appear if the function ran. It does not appear because both expressions have left values that determine the result.

V1.0.0 also has limitations to keep in mind:

- `BREAK` and `CONTINUE` outside a loop do nothing and report no error.
- Float-to-int conversion in assignments and function arguments truncates silently toward zero; a typed function argument such as `value<int>:2.6` supplies the integer `2`.
- A quoted string cannot contain a literal line break; use `
`.
- `int()`, `float()`, and `str()` are unavailable, and `IMPORT` is unsupported.
- Self-recursion, mutual recursion, and calls before a function definition are rejected.
- There is no tool to bundle a `.vlt` script as a standalone executable. A script needs `valtc`; embedding the runtime in a C++ app is the current standalone-shipping route.

## Runnable example

```vlt
FUNCTION rhs()->bool
    CALL println value<str>:"SIDE_EFFECT" END
    RETURN True
END
CALL println value<bool>:False && (CALL rhs END) END
CALL println value<bool>:True || (CALL rhs END) END
```

**Expected output — Standard output:**
```text
false
true
```

**What each line does**

- Lines 1–4 define a function that prints a marker and returns `True`.
- Line 5 prints false without calling `rhs` because the left side decides `&&`.
- Line 6 prints true without calling `rhs` because the left side decides `||`.

**Run it:** Save as `logic.vlt` and run `valtc --file logic.vlt`.

## Common mistakes

- Expecting `SIDE_EFFECT` to appear here: neither right-side call is evaluated.
- Assuming short-circuiting lets a non-boolean expression pass type checking. Both sides still need valid boolean types.

## Next lesson

[Debugger and tracer](11-debugger.md)

## Going deeper (optional)

[Known limitations reference](../Language-references/limitations.md)
