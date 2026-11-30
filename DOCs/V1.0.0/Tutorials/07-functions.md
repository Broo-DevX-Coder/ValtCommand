# Write and call functions

Skip this if you already know how to define functions with parameters and return values.

## Goal

Define a value-returning function and a `void` function.

## Prerequisites

Lessons 02–06, or familiarity with typed variables, calls, and blocks.

## How it works

A function definition begins with `FUNCTION`, then its name and a parenthesized parameter list, followed by `->` and the return type. Always write parentheses, even for a function with no parameters. End the body with `END`. A parameter declaration uses `name<type>`. To call the function, write `CALL name argument<type>:value END`; the argument name must match the parameter name. Use `GET` to read a parameter inside the body.

A non-void function returns a value with `RETURN expression`. A `void` function has no returned value and can finish by reaching `END`. Calls can be used as statements or as expressions when they return a value.

V1.0.0 does not support recursion or calling a function before its definition. Define functions before use, and do not write direct or mutual recursive calls. The example defines `double` first, then calls it; `announce` shows a no-argument void function.

## Runnable example

```vlt
FUNCTION double(value<int>)->int
    RETURN GET value * 2
END
FUNCTION announce()->void
    CALL println value<str>:"Ready" END
END
SET answer<int> = CALL double value<int>:21 END
CALL println value<int>:GET answer END
CALL announce END
```

**Expected output — Standard output:**
```text
42
Ready
```

**What each line does**

- Lines 1–3 define `double`, which returns twice its named integer parameter.
- Lines 4–6 define a no-argument `void` function.
- Line 7 calls `double` with the required `value<int>` argument and stores its result.
- Lines 8–9 print the result and call `announce`.

**Run it:** Save as `function.vlt` and run `valtc --file function.vlt`.

## Common mistakes

- Omitting `()` in a function definition is invalid.
- A call argument name must match the function parameter name exactly.
- A non-void function needs a return statement; recursion and forward calls are rejected during analysis.

## Next lesson

[Built-in functions](08-built-in-functions.md)

## Going deeper (optional)

[Functions reference](../Language-references/functions.md)
