# CLI options

Skip this if you already know how to run programs with command-line options.

## Goal

Choose a source input, turn on debugging, and understand basic CLI outcomes.

## Prerequisites

Lesson 01, or familiarity with running commands in a terminal.

## How it works

`valtc` accepts a source file or source text. These common options are verified for V1.0.0:

| Option | What it does |
|---|---|
| `-f`, `--file FILE` | Run the source file. Relative paths use the current working directory. |
| `-e`, `--eval CODE` | Run non-empty source text directly. |
| `-d`, `--debug` | Enable debugger mode. |
| `--break VALUE...` | Register one or more line breakpoints; requires debug mode. |
| `-l`, `--logs` | Write debugger logs to standard error; requires debug mode. |
| `--log-file FILE` | Write debugger logs to a file; requires debug mode and takes priority over `--logs`. |
| `-h`, `--help` | Print help and exit successfully. |
| `-v`, `--version` | Print version and license text, then exit successfully. |

Give one source option, not both. With no arguments, `valtc` prints `No work to do ...` to standard error, exits with code 1, and does not print help. A missing file path prints `Cannot open file: "<absolute normalized path>"` to standard error and exits with code 3. A script syntax or runtime failure exits with code 2; successful runs exit 0. The example uses `--eval`, so it does not need a source file.

## Runnable example

```vlt
CALL println value<str>:"CLI ready" END
```

**Expected output — Standard output:**
```text
CLI ready
```

**Run it:** `valtc --eval 'CALL println value<str>:"CLI ready" END'`.

**What each line does**

- The source calls `println` with a string and ends the call.
- `--eval` supplies this source directly to the interpreter.

## Common mistakes

- Combining `--file` and `--eval` is rejected by the CLI parser.
- `--logs` and `--break` require `--debug`; without it, they do not enable debugging.
- A missing file is a CLI error, not a script error:

  Command: `valtc --file missing.vlt`

  **Standard output:** *(empty)*

  **Standard error:**
  ```text
  Cannot open file: "<absolute normalized path>"
  ```

  **Exit code:** `3`.
- With no arguments, the CLI prints no help:

  **Standard output:** *(empty)*

  **Standard error:**
  ```text
  No work to do ...
  ```

  **Exit code:** `1`.

## Next lesson

[C++ embedding](13-cpp-run.md)

## Going deeper (optional)

[CLI reference](../cli.md)
