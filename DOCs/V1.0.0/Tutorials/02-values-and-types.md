# Values and types

Skip this if you already know how typed values work in a programming language.

## Goal

Recognize the main ValtCommand value types and how they print.

## Prerequisites

Lesson 01, or basic familiarity with source code and a terminal.

## How it works

The common types are `int` for whole numbers, `float` for decimal numbers, `str` for text, and `bool` for truth values. Boolean literals are spelled exactly `True` and `False`; spelling is case-sensitive. The standard output functions display booleans as lowercase `true` and `false`.

An integer literal such as `7` has type `int`, while a decimal literal such as `3.5` has type `float`. `int` and `float` are compatible in numeric assignments and typed function arguments. When a float is converted to int, the fractional part is silently discarded toward zero: `2.6` becomes `2`, and `-2.6` becomes `-2`. This compatibility does not mean strings or booleans convert to numbers.

String literals can use either quote style. A literal line break cannot appear inside a quoted string; use the `
` escape when you need a newline in the text. Variables are read with `GET`; this example uses literals directly so it can focus on values.

## Runnable example

```vlt
CALL println value<int>:42 END
CALL println value<float>:3.5 END
CALL println value<int>:2.6 END
CALL println value<str>:"hello" END
CALL println value<bool>:True END
CALL println value<bool>:False END
```

**Expected output — Standard output:**
```text
42
3.5
2
hello
true
false
```

**What each line does**

- Lines 1–2 print an integer and a float.
- Line 3 converts the compatible float argument to `int`, truncating it to `2`.
- Lines 4–6 print a string and both boolean values.

**Run it:** Save as `types.vlt` and run `valtc --file types.vlt`.

## Common mistakes

- `true` and `false` are not boolean literals. Write `True` and `False`; their printed forms are lowercase.
- `int()`, `float()`, and `str()` conversion functions are not available in V1.0.0. Use compatible numeric values where supported, and choose the right type when creating other values.

## Next lesson

[Variables](03-variables.md)

## Going deeper (optional)

[Types and values reference](../Language-references/types-and-values.md)
