# Operators and precedence

Skip this if you already know basic arithmetic.

## Goal

Combine arithmetic, comparisons, and parentheses safely.

## Prerequisites

Basic arithmetic. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

Arithmetic includes `+`, `-`, `*`, `/`, `%%` (integer division), `%` (remainder), and `**` (power). Multiplication and division bind more tightly than addition and subtraction, and power binds more tightly than a leading minus. Comparisons such as `<` produce booleans. Parentheses make your intended grouping clear. Logical operators require boolean operands.

## Runnable example

```vlt
SET total<float> = 2 + 3 * 4
SET power<float> = 2 ** 3 ** 2
SET remainder<float> = 7 % 2
CALL println value<float>:GET total END
CALL println value<float>:GET power END
CALL println value<float>:GET remainder END
```

**Expected output** (standard output):
```text
14
512
1
```

**Run it:** Run `valtc --file operators.vlt`.

## Common mistakes

- `%` and `%%` are not interchangeable: `%` gives a remainder, while `%%` truncates the quotient.
- Division by zero reports a runtime error.

## Next lesson

[05 Conditions](05-conditions.md)

## Going deeper (optional)

[Full reference: expressions-and-operators.md](../Language-references/expressions-and-operators.md)
