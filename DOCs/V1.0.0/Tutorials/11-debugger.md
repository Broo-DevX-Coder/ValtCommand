# Trace code with the debugger

Skip this if you already know running a script from a file.

## Goal

Turn on tracing and stop at a chosen source line.

## Prerequisites

Running a script from a file. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

Run `valtc --debug --logs --break FILE:LINE --file FILE` to enable debug mode, show debugger messages, and set a breakpoint. Line numbers start at 1. The CLI debugger accepts commands at a stop; `c` continues. A breakpoint on a line only triggers if execution emits a runtime event there, so choose a line with an executable statement. The example prints two lines; breakpoint on line 2 and continue when prompted.

## Runnable example

```vlt
CALL println value<str>:"before" END
CALL println value<str>:"after" END
```

**Expected output** (standard output):
```text
before
[debugger stops on line 2; enter c]
after
```

**Run it:** Save the code as `trace.vlt`, then run `valtc --debug --logs --break trace.vlt:2 --file trace.vlt`.

## Common mistakes

- A breakpoint on a blank line or an `END` line may not stop because those lines may emit no runtime event.
- `--break` and `--logs` need `--debug` to take effect.

## Next lesson

[12 Cli Options](12-cli-options.md)

## Going deeper (optional)

[Full reference: tracer-debugger.md](../Language-references/tracer-debugger.md)
