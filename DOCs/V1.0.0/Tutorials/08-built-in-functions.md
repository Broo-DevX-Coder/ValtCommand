# Useful built-in functions

Skip this if you already know function calls.

## Goal

Use a few common Math, STDIO, and Format functions.

## Prerequisites

Function calls. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

V1.0.0 includes built-in functions. This example focuses on `abs` from Math, `println` from STDIO, and `format` from Format. The function-call shape is `CALL name argument<type>:value END`; argument names and types must match the function signature. `format` takes a format string and a value; `{}` is replaced by that value. Use `print` when you do not want a trailing newline and `println` when you do.

## Runnable example

```vlt
SET magnitude<int> = CALL abs x<int>:-8 END
SET message<str> = CALL format format<str>:"Magnitude: {}" value<int>:GET magnitude END
CALL println value<str>:GET message END
```

**Expected output** (standard output):
```text
Magnitude: 8
```

**Run it:** Run `valtc --file builtins.vlt`.

## Common mistakes

- A misspelled argument name is not accepted as a substitute for the required parameter name.
- The first `{}` placeholder needs a corresponding value argument.

## Next lesson

[09 Error Messages](09-error-messages.md)

## Going deeper (optional)

[Full reference: built-in-functions.md](../Language-references/built-in-functions.md)
