# Read common error messages

Skip this if you already know running a script.

## Goal

Use an error’s type, message, and source line to find a fix.

## Prerequisites

Running a script. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

When a file script fails, `valtc` prints a formatted error to standard error and exits with code 2. The type names are clues: `SyntaxError` means the source shape is invalid, `NameError` means a name could not be found, and `TypeError` means an expression or argument has the wrong type. The formatter includes a numbered source line and, for file runs, the file path. This example intentionally fails because `GET missing` names no declared variable.

## Runnable example

```vlt
CALL println value<int>:GET missing END
```

**Expected output** (standard output):
```text
ERROR: NameError: 'missing' is not defined
EXIT: 2
```

**Run it:** Run `valtc --file errors.vlt`; the command returns exit code 2 and prints the diagnostic on standard error.

## Common mistakes

- If the CLI says it cannot open a file, that is a file path problem (exit code 3), not a script error.
- Check the named line first, then look for an earlier declaration or a missing `GET`.

## Next lesson

[10 Short Circuit](10-short-circuit.md)

## Going deeper (optional)

[Full reference: errors.md](../Language-references/errors.md)
