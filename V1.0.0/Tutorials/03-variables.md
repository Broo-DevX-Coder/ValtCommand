# Variables with SET and GET

Skip this if you already know how to declare, read, and update typed variables.

## Goal

Create a variable, read it, and assign a new value.

## Prerequisites

Lesson 02, or familiarity with typed values.

## How it works

A mutable variable declaration uses `SET name<type> = value`. Both the type and initial value are required. Read the current value with `GET name`; a bare name is not a value expression. To change an existing variable, use `SET name = expression` without repeating its type.

A variable keeps its declared type after assignment. `int` and `float` are compatible: assigning `2.6` to an `int` variable stores `2` because conversion truncates toward zero. Assigning an incompatible type, such as a string to an integer variable, is rejected before execution with `TypeError: Cannot assign value of type 'str' to variable 'score' of type 'int'`.

`SET_CONST` declares a constant using the same typed initializer form. A constant can be read with `GET`, but assigning to it later fails with `ImmutableError`. Built-in constants such as `PI` also cannot be changed. This lesson uses a mutable variable so it can demonstrate reassignment.

## Runnable example

```vlt
SET score<int> = 7
CALL println value<int>:GET score END
SET score = 2.6
CALL println value<int>:GET score END
```

**Expected output — Standard output:**
```text
7
2
```

**What each line does**

- Line 1 declares `score` as a mutable `int` initialized to 7.
- Line 2 reads it with `GET` and prints it.
- Line 3 assigns a float; numeric conversion stores the truncated integer 2.
- Line 4 prints the updated value.

**Run it:** Save as `variables.vlt` and run `valtc --file variables.vlt`.

## Common mistakes

- Writing `score` instead of `GET score` where a value is needed produces a syntax error.
- `SET fresh = 3` is an assignment, not a declaration. Declare a new variable with a type and initializer.
- To declare a constant, use `SET_CONST limit<int> = 10`; trying to update `limit` later reports `ImmutableError`.

## Next lesson

[Operators and precedence](04-operators.md)

## Going deeper (optional)

[Variables reference](../Language-references/variables.md)
