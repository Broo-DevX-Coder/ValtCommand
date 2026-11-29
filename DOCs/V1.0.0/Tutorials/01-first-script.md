# Running your first script

Skip this if you already know absolute beginners.

## Goal

Create a file and run it with valtc.

## Prerequisites

Absolute beginners. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

Save ValtCommand source in a `.vlt` file, then pass its path with `--file`. The current directory is where relative paths are resolved. A script can call `println` to write a line to standard output. Calls use the form `CALL name argument<type>:value END`; this example uses one string argument. The language keywords are uppercase, and strings can use double quotes.

## Runnable example

```vlt
CALL println value<str>:"Hello, ValtCommand!" END
```

**Expected output** (standard output):
```text
Hello, ValtCommand!
```

**Run it:** `valtc --file hello.vlt`

## Common mistakes

- An unknown option is rejected by the CLI parser; check spelling and use `valtc --help` for the available flags.
- Use `--eval` for a short one-line experiment, or save the code as a `.vlt` file for repeat runs.

## Next lesson

[02 Values And Types](02-values-and-types.md)

## Going deeper (optional)

[Full reference: cli.md](../cli.md)
