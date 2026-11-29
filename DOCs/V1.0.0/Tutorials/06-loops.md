# Repeat work with loops

Skip this if you already know conditions and SET/GET.

## Goal

Run a block repeatedly with WHILE.

## Prerequisites

Conditions and set/get. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

`WHILE condition THEN` repeats its body while the condition is `True`. It ends with `END`. Update a loop variable inside the body so the condition eventually becomes false. `BREAK` and `CONTINUE` are available inside loops, but the first lesson is clearer with a counter. A loop condition must be boolean.

## Runnable example

```vlt
SET count<int> = 1
WHILE GET count <= 3 THEN
    CALL println value<int>:GET count END
    SET count = GET count + 1
END
CALL println value<str>:"finished" END
```

**Expected output** (standard output):
```text
1
2
3
finished
```

**Run it:** Run `valtc --file loop.vlt`.

## Common mistakes

- If the body never changes a value that can end the condition, the loop may run forever.
- A non-boolean WHILE condition is a type error.

## Next lesson

[07 Functions](07-functions.md)

## Going deeper (optional)

[Full reference: loops.md](../Language-references/loops.md)
