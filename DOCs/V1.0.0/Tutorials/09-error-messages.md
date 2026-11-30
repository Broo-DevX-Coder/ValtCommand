# Error messages

Skip this if you already know how to use a diagnostic to find a source-code problem.

## Goal

Read four common script errors and distinguish them from CLI file errors.

## Prerequisites

Lesson 01, or familiarity with running a `.vlt` file from a terminal.

## How it works

File-script diagnostics go to standard error; standard output stays empty. The CLI prints a blank line, error type and message, a dashed divider, numbered source line, and file path. Script errors exit 2: `NameError` is an unknown name, `TypeError` an incompatible type, `SyntaxError` invalid or incomplete source, and `RuntimeError` a failure during execution.

Save the code as `09-undefined-variable.vlt` and run `valtc --file 09-undefined-variable.vlt`. In the output below, `/home/you/project/09-undefined-variable.vlt` shows where your own file is; use the path where you saved it. To see the process exit code, run `echo $?` on Linux or macOS, or `echo %ERRORLEVEL%` in Windows Command Prompt.

A missing file is a CLI error: the interpreter never starts. Success exits 0.

## Example 1: undefined variable

```vlt
CALL println value<int>:GET missing END
```

**Expected output — Standard output:** *(empty)*

**Expected output — Standard error:**
```text

NameError: 'missing' is not defined
------------------------------------------
1-|  CALL println value<int>:GET missing END

------------------------------------------
Unknown variable

File: /home/you/project/09-undefined-variable.vlt

```

**Exit code:**
```text
2
```

**What each line does**

- The source asks `GET` to read a variable named `missing`, which was never declared.
- The CLI reports a `NameError`; declare the variable before reading it, or correct the name.

## Example 2: incompatible type

```vlt
SET i<int> = "55"
```

**Expected output — Standard output:** *(empty)*

**Expected output — Standard error:**
```text

TypeError: expected 'int', got 'str'
------------------------------------------
1-|  SET i<int> = "55"

File: /home/you/project/09-wrong-type.vlt

```

**Exit code:**
```text
2
```

**What each line does**

- The declaration requires an integer but supplies a string literal.
- Use an integer literal such as `55`, or declare `i<str>` if the value is text.

## Example 3: missing END

```vlt
IF True THEN
    CALL println value<str>:"inside" END
```

**Expected output — Standard output:** *(empty)*

**Expected output — Standard error:**
```text

SyntaxError: unexpected token '(end of code!)'
------------------------------------------
2-|      CALL println value<str>:"inside" END

------------------------------------------
Expected `END` to close the IF statement.

File: /home/you/project/09-missing-end.vlt

```

**Exit code:**
```text
2
```

**What each line does**

- Line 1 opens an `IF` block.
- Line 2 closes the `println` call, but not the `IF`; add another `END` on a new line.

## Example 4: division by zero

```vlt
SET result<float> = 1 / 0
```

**Expected output — Standard output:** *(empty)*

**Expected output — Standard error:**
```text

RuntimeError: division by zero
------------------------------------------
1-|  SET result<float> = 1 / 0

File: /home/you/project/09-division-by-zero.vlt

```

**Exit code:**
```text
2
```

**What each line does**

- The expression divides one by zero while the program runs.
- Check that the divisor is nonzero before dividing.

## Wrong-file CLI example

Command: `valtc --file missing.vlt`

**Standard output:** *(empty)*

**Standard error:**
```text
Cannot open file: "<absolute normalized path>"
```

**Exit code:** `3`

**What each part means**

- `--file missing.vlt` asks `valtc` to open a source file.
- The CLI fails before parsing; correct the path. Script diagnostics use exit code 2.

## Common mistakes

- Looking for a script diagnostic on standard output; the CLI writes it to standard error.
- Treating exit code 3 as a source error; it means the CLI could not open the requested file.

## Next lesson

[Short-circuit logic and known limitations](10-short-circuit.md)

## Going deeper (optional)

[Errors reference](../Language-references/errors.md)
