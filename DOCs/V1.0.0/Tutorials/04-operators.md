# Operators and precedence

Skip this if you already know arithmetic, comparisons, and boolean logic.

## Goal

Use arithmetic and logical operators while controlling how expressions group.

## Prerequisites

Lessons 02–03, or familiarity with typed values and variables.

## How it works

The arithmetic operators are `+`, `-`, `*`, `/`, `%%` (truncated integer division), `%` (remainder), and `**` (power). `*` and `/` bind more tightly than `+` and `-`. Power is right-associative, so `2 ** 3 ** 2` means `2 ** (3 ** 2)` and evaluates to 512. Power binds more tightly than unary minus, so `-2 ** 2` means `-(2 ** 2)` and evaluates to -4. Parentheses make grouping visible.

When both operands are integers, `/` returns a float: `7 / 2` is `3.5`. `%%` truncates the quotient toward zero and also returns a float: `7 %% 2` is `3.0` (printed as `3`). `%` returns the remainder as a float. Comparisons such as `==` and `<` return booleans. Logical `&&` means AND, `||` means OR, and `!` means NOT; they require boolean operands.

## Runnable example

```vlt
SET quotient<float> = 7 / 2
SET whole<float> = 7 %% 2
SET remainder<float> = 7 % 2
SET power<int> = 2 ** 3 ** 2
SET negative<int> = -2 ** 2
CALL println value<float>:GET quotient END
CALL println value<float>:GET whole END
CALL println value<float>:GET remainder END
CALL println value<int>:GET power END
CALL println value<int>:GET negative END
CALL println value<bool>:(GET whole == 3) && !(GET remainder == 0) END
```

**Expected output — Standard output:**
```text
3.5
3
1
512
-4
true
```

**What each line does**

- Lines 1–3 compare division, integer division, and remainder on integer operands.
- Lines 4–5 show right-associative power and power binding tighter than unary minus.
- Lines 6–10 print the numeric results.
- Line 11 combines a comparison, AND, and NOT to produce a boolean.

**Run it:** Save as `operators.vlt` and run `valtc --file operators.vlt`.

## Common mistakes

- `%` and `%%` differ: one returns a remainder, the other a truncated quotient.
- `1 < 2 < 3` is not a chained comparison. Compare separately and combine with `&&`.

## Next lesson

[Conditions](05-conditions.md)

## Going deeper (optional)

[Expressions and operators reference](../Language-references/expressions-and-operators.md)
