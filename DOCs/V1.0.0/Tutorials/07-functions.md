# Write and call functions

Skip this if you already know values and variables.

## Goal

Define a reusable function that returns a value.

## Prerequisites

Values and variables. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

A function definition has a name, parentheses, an arrow and return type, a body, then `END`. Parentheses are required even when there are no parameters: `FUNCTION greet()->void`. Use `RETURN expression` to give back a value. Call a function with `CALL name arguments END`; a call used as a value can be assigned or printed. In this version, define a function before calling it.

## Runnable example

```vlt
FUNCTION double(value<int>)->int
    RETURN GET value * 2
END
SET answer<int> = CALL double value<int>:21 END
CALL println value<int>:GET answer END
```

**Expected output** (standard output):
```text
42
```

**Run it:** Run `valtc --file function.vlt`.

## Common mistakes

- A definition without `()` is invalid, even if it takes no arguments.
- A non-void function needs a return value on every path.

## Next lesson

[08 Built In Functions](08-built-in-functions.md)

## Going deeper (optional)

[Full reference: functions.md](../Language-references/functions.md)
