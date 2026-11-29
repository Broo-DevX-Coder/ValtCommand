# Choose common valtc options

Skip this if you already know running commands in a terminal.

## Goal

Run code from a file or directly, and find CLI help.

## Prerequisites

Running commands in a terminal. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

`valtc --file program.vlt` runs a source file. `valtc --eval "...source..."` runs source text directly. Use only one source option at a time. `--help` lists the options and `--version` prints version information. `--debug` enables debugger mode; combine it with `--break` for a chosen line or `--logs` to print debugger messages to standard error. Script output goes to standard output; diagnostics and debugger logs go to standard error.

## Runnable example

```vlt
CALL println value<str>:"CLI ready" END
```

**Expected output** (standard output):
```text
CLI ready
```

**Run it:** Run `valtc --eval 'CALL println value<str>:"CLI ready" END'`.

## Common mistakes

- Passing both `--file` and `--eval` is rejected by the CLI.
- A missing file path produces “Cannot open file” and exit code 3.

## Next lesson

[13 Cpp Run](13-cpp-run.md)

## Going deeper (optional)

[Full reference: cli.md](../cli.md)
