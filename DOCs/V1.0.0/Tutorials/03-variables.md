# Variables with SET and GET

Skip this if you already know typed variables.

## Goal

Declare, read, and update a variable.

## Prerequisites

Typed variables. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

Declare a mutable variable with `SET name<type> = value`. Its initial value and type are required. Read it with `GET name`. To update an existing variable, write `SET name = expression` without repeating the type. Assignment keeps the declared type. `SET_CONST` makes a constant, but this lesson uses a mutable variable.

## Runnable example

```vlt
SET score<int> = 7
CALL println value<int>:GET score END
SET score = GET score + 1
CALL println value<int>:GET score END
```

**Expected output** (standard output):
```text
7
8
```

**Run it:** Run `valtc --file variables.vlt`.

## Common mistakes

- Using `score` without `GET` where a value is expected causes a syntax error.
- `SET fresh = 3` does not declare a new variable. Declare it first with a type and initializer.

## Next lesson

[04 Operators](04-operators.md)

## Going deeper (optional)

[Full reference: variables.md](../Language-references/variables.md)
