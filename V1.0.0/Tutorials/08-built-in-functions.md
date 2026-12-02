# Built-in functions

Skip this if you already know how named function calls and standard libraries work.

## Goal

Use common Math, STDIO, and Format functions by their V1.0.0 names and signatures.

## Prerequisites

Lessons 02–07, or familiarity with typed values and named calls.

## How it works

Built-in calls use the same `CALL name argument<type>:value END` syntax as user functions. Names and argument labels must match. Math functions accept numeric values through their `any`-typed parameters, then check at runtime that the values are `int` or `float`. `println` accepts an optional `value` of any type and prints a newline; `print` accepts optional `value` and `end` (a string). `input` accepts an optional prompt and returns a string.

Here are 11 useful signatures. “Optional” means the named argument can be left out.

| Function | Arguments | Returns |
|---|---|---|
| `abs` | `x: int or float` | `float` |
| `sqrt` | `x: int or float` | `float` |
| `pow` | `base: int or float`, `exp: int or float` | `float` |
| `floor` | `x: int or float` | `int` |
| `ceil` | `x: int or float` | `int` |
| `round` | `x: int or float` | `int` |
| `random` | none | `float` |
| `print` | `value: any` (optional), `end: str` (optional) | `void` |
| `println` | `value: any` (optional) | `void` |
| `input` | `prompt: any` (optional) | `str` |
| `format` | `text: str`; additional named values of any type | `str` |

`format` uses named placeholders. Each `{name}` is replaced with the value of the argument named `name`; several different placeholders and repeated placeholders are supported. It does not treat bare `{}` as a positional slot. `print` and `println` display floating-point values with the runtime formatter’s full output; on the checked V1.0.0 binary, `PI` prints as `3.1415926535897932385`.

`PI`, `E`, `TAU`, `INF`, `NAN`, `INT_MIN`, `INT_MAX`, `FLOAT_MIN`, `FLOAT_MAX`, and `FLOAT_EPSILON` are built-in constants: they are already available by name without a declaration.

## Runnable example

```vlt
SET magnitude<float> = CALL abs x<int>:-8 END
SET message<str> = CALL format text<str>:"{name}: {value}; again {name}" name<str>:"Magnitude" value<float>:GET magnitude END
CALL println value<str>:GET message END
CALL println value<float>:GET PI END
```

**Expected output — Standard output:**
```text
Magnitude: 8; again Magnitude
3.1415926535897932385
```

**What each line does**

- Line 1 calls `abs` with its required `x` argument and stores the float result.
- Line 2 supplies two named values and demonstrates a repeated placeholder.
- Line 3 prints the formatted string.
- Line 4 prints the built-in `PI` constant using the runtime’s floating-point formatter.

**Run it:** Save as `builtins.vlt` and run `valtc --file builtins.vlt`.

## Common mistakes

- An argument label like `value` does not satisfy a function requiring `x`.
- Every `{name}` placeholder needs a matching named argument. Use `{name}`, not `{}`, for Format.

## Next lesson

[Error messages](09-error-messages.md)

## Going deeper (optional)

[Built-in functions reference](../Language-references/built-in-functions.md)
