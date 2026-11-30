# Debugger and tracer

Skip this if you already know how to run a script with a breakpoint.

## Goal

Stop on an executable source line, inspect the debugger prompt, and continue.

## Prerequisites

Lessons 01 and 12, or familiarity with running a file from a terminal.

## How it works

Use `valtc --debug --break FILE:LINE --file FILE` to enable debugging and register a one-based line breakpoint. The breakpoint path is compared after both paths are converted to absolute, lexically normalized paths. Equivalent spellings such as `trace.vlt` and `./trace.vlt` therefore match when they identify the same file. A line-only breakpoint uses the file passed to `--file`.

The default stop handler writes a `> ` prompt to standard output. Enter `c` or `continue` to keep running; `n` or `nextl` to stop at the next executable line; or `e` or `exit` to terminate the process. The inspection commands are `sv` / `show vars`, `sf` / `show functions`, and `sc` / `show scope info`; each prints its table or scope summary and returns to the prompt. `n` adds a temporary stop at the next executable line, then removes that temporary breakpoint after it is used. The default `e` command calls `std::exit(0)`, which ends the whole process.

Breakpoints are checked on Runtime events. Empty lines, comment-only lines, and block `END` lines have no Runtime event, so a breakpoint there never triggers. Put a breakpoint on a statement line. Here the breakpoint is line 2.

## Runnable example

```vlt
CALL println value<str>:"before" END
CALL println value<str>:"after" END
```

**Run it:** Save as `trace.vlt`; run `valtc --debug --break trace.vlt:2 --file trace.vlt`, then type `c` at the prompt.

**Expected output — Standard output (session transcript):**
```text
before
> after
```

**What each line does**

- Line 1 prints `before` before the breakpoint.
- Line 2 reaches the breakpoint and displays `> `; typing `c` continues execution.
- Line 2 then prints `after`.

## Common mistakes

- A breakpoint on a blank or `END` line cannot stop; select an executable statement instead.
- `--break` has no effect unless `--debug` is enabled.
- Typing an unrecognized command prints ``Command `<name>` not found!`` and leaves the prompt active.

## Next lesson

[CLI options](12-cli-options.md)

## Going deeper (optional)

[Debugger and tracer reference](../Language-references/tracer-debugger.md)
