# Values and types

Skip this if you already know basic values in programming.

## Goal

Recognize ValtCommand’s common value types.

## Prerequisites

Basic values in programming. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

V1.0.0 has `int` for whole numbers, `float` for decimal numbers, `str` for text, and `bool` for `True` or `False`. A literal’s type matters when you declare a variable or pass a typed function argument. Strings may use single or double quotes. Use `GET` when reading a variable; a bare variable name is not a value expression. This example prints a value of each common type.

## Runnable example

```vlt
CALL println value<int>:42 END
CALL println value<float>:3.5 END
CALL println value<str>:"hello" END
CALL println value<bool>:True END
```

**Expected output** (standard output):
```text
42
3.5
hello
true
```

**Run it:** Save as `types.vlt` and run `valtc --file types.vlt`.

## Common mistakes

- `true` is not the boolean literal; write `True`. ValtCommand is case-sensitive.
- V1.0.0 has no `int()`, `float()`, or `str()` conversion functions. Choose a value of the needed type directly.

## Next lesson

[03 Variables](03-variables.md)

## Going deeper (optional)

[Full reference: types-and-values.md](../Language-references/types-and-values.md)
