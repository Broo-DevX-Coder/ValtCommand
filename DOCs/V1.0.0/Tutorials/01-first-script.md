# Run your first script

## Goal

Save a small program and run it with `valtc`.

## Prerequisites

A terminal and a ValtCommand 1.0.0 `valtc` executable.

## How it works

ValtCommand source files conventionally use the `.vlt` extension. `valtc --file hello.vlt` reads and runs the file from the current working directory. You can also pass a path to a file elsewhere. The script’s own output goes to standard output, so you can read it in the terminal or redirect it as you would other command output.

A call starts with `CALL`, names a function, gives any named arguments, and ends with `END`. In this example, `println` receives a string argument called `value`. It prints the text and adds a newline. Keywords are uppercase, while function names and type names are lowercase. Text can use either single or double quotes.

Comments let you annotate source without running it. `//` starts a line comment; `/*` and `*/` surround a block comment. The runnable example includes both forms.

## Runnable example

```vlt
// A line comment
/* A block comment */
CALL println value<str>:"Hello, ValtCommand!" END
```

**Expected output — Standard output:**
```text
Hello, ValtCommand!
```

**What each line does**

- Line 1 is ignored as a comment.
- Line 2 is also ignored; the comment ends at `*/`.
- Line 3 calls `println` with the `str` value and ends the call with `END`.

**Run it:** Save the example as `hello.vlt`, then run `valtc --file hello.vlt`.

## Common mistakes

- For a wrong path, `valtc --file missing.vlt` has empty standard output. Standard error is:
  ```text
  Cannot open file: "<absolute normalized path>"
  ```
  It exits with code 3; check the current folder or correct the path.
- A call without its closing `END` reports `SyntaxError: unexpected token '(end of code!)'`. Add `END` to close the call.

## Next lesson

[Values and types](02-values-and-types.md)

## Going deeper (optional)

[CLI reference](../cli.md)
