# Debugger breakpoints and tracing

Skip this if you already know how to stop a script at a line and inspect it.

## Goal

Pause a script, inspect its variables, and continue execution.

## Prerequisites

Lesson 01, or familiarity with running a file from a terminal.

## How it works

Use `valtc --debug --break FILE:LINE --file FILE` to enable the interactive debugger and register a one-based source line. You can give a relative or absolute path; ValtCommand converts the breakpoint and source paths to absolute paths and lexically normalizes them before matching. For example, `trace.vlt`, `./trace.vlt`, and the absolute path match when they identify the same file. Breakpoints on empty lines, comments, and block `END` lines never trigger because those lines have no executable runtime event.

At a stop, the default prompt is `> `. Enter `c` or `continue` to continue; `n` or `nextl` to stop at the next executable line; or `e` or `exit` to end the process. `sv` / `show vars` displays variables, `sf` / `show functions` displays functions, and `sc` / `show scope info` displays scope details, then returns to the prompt. The prompt waits for another command. The characters you type are terminal input and are not part of standard output.

`--logs` enables tracing only when `--debug` is also enabled. It writes debugger log messages to standard error; if a valid `--log-file` is set, the logs go to that file instead.

## Runnable example: continue at a breakpoint

```vlt
CALL println value<str>:"before" END
CALL println value<str>:"after" END
```

Save as `trace.vlt` and run `valtc --debug --break trace.vlt:2 --file trace.vlt`.

**Expected output — Standard output:**

```text
before
> after
```

**Terminal session** (the user types `c` at the prompt):

```text
$ valtc --debug --break trace.vlt:2 --file trace.vlt
before
> c
after
```

**What each line does**

- Line 1 prints before the debugger stops.
- Line 2 is the breakpoint; entering `c` resumes and prints `after`.

## Runnable example: inspect a loop variable

```vlt
SET total<int> = 2
SET index<int> = 0
WHILE GET index < 1 THEN
    SET total = GET total + 1
    SET index = GET index + 1
END
CALL println value<int>:GET total END
```

Run `valtc --debug --break loop-inspect.vlt:5 --file loop-inspect.vlt`, then type `sv` and `c`. The stop on line 5 happens after the `SET total` statement, so the variable table shows `total` as `3`.

**Expected output — Standard output:**

```text
> +---------------+----------+-----------+----------+----------------------+
| Name          | Scope ID | Data Type | Constant | Value                |
+---------------+----------+-----------+----------+----------------------+
| total         | 0        | int       | False    | 3                    |
| index         | 0        | int       | False    | 0                    |
| FLOAT_MAX     | 0        | float     | True     | 1.18973e+4932        |
| INT_MAX       | 0        | int       | True     | 9223372036854775807  |
| INT_MIN       | 0        | int       | True     | -9223372036854775808 |
| NAN           | 0        | float     | True     | nan                  |
| INF           | 0        | float     | True     | inf                  |
| E             | 0        | float     | True     | 2.71828              |
| FLOAT_EPSILON | 0        | float     | True     | 1.0842e-19           |
| FLOAT_MIN     | 0        | float     | True     | 3.3621e-4932         |
| TAU           | 0        | float     | True     | 6.28319              |
| PI            | 0        | float     | True     | 3.14159              |
+---------------+----------+-----------+----------+----------------------+
> 3
```

**Terminal session** (the commands `sv` and `c` are typed at the two prompts):

```text
$ valtc --debug --break loop-inspect.vlt:5 --file loop-inspect.vlt
> sv
+---------------+----------+-----------+----------+----------------------+
| Name          | Scope ID | Data Type | Constant | Value                |
+---------------+----------+-----------+----------+----------------------+
| total         | 0        | int       | False    | 3                    |
| index         | 0        | int       | False    | 0                    |
| FLOAT_MAX     | 0        | float     | True     | 1.18973e+4932        |
| INT_MAX       | 0        | int       | True     | 9223372036854775807  |
| INT_MIN       | 0        | int       | True     | -9223372036854775808 |
| NAN           | 0        | float     | True     | nan                  |
| INF           | 0        | float     | True     | inf                  |
| E             | 0        | float     | True     | 2.71828              |
| FLOAT_EPSILON | 0        | float     | True     | 1.0842e-19           |
| FLOAT_MIN     | 0        | float     | True     | 3.3621e-4932         |
| TAU           | 0        | float     | True     | 6.28319              |
| PI            | 0        | float     | True     | 3.14159              |
+---------------+----------+-----------+----------+----------------------+
> c
3
```

**What each line does**

- Lines 1–2 create the total and loop counter.
- Lines 3–4 begin the loop and raise `total` to 3; the stop on line 5 is before the counter update, so `sv` shows `total` as 3 and `index` as 0.
- Line 7 displays the total after continuing.

## Common mistakes

- The paths in `--break` and `--file` must identify the same file; they do not need identical spelling because ValtCommand normalizes them before matching.
- `--break` needs `--debug` to pause execution.
- Empty lines, comments, and `END` lines do not trigger breakpoints.

## Next lesson

[CLI options](12-cli-options.md)

## Going deeper (optional)

[Debugger and tracer reference](../Language-references/tracer-debugger.md)
