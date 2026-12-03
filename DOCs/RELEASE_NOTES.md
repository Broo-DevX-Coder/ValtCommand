# ValtCommand v1.0.0 Release Notes

**Release Version:** `1.0.0`  
**License:** MIT ([LICENCE](./LICENCE))  
**Standard:** C++20 (`CMake >= 3.20`)  

ValtCommand `1.0.0` is the first stable release of the ValtCommand command-based scripting language, its command-line runner (`valtc`), and its embeddable C++20 runtime library (`ValtCommand::valtcommand`).

---

## Highlights

- **Stable Language & Runtime (`1.0.0`)**: Strongly typed command-based scripting with static semantic analysis, block scoping, user-defined functions, control flow, and structured diagnostics.
- **CLI Runner (`valtc`)**: Execute `.vlt` script files or inline expressions, with built-in interactive debugging, breakpoints, and tracer event logging.
- **C++20 Embedding Library**: Clean CMake package (`ValtCommand::valtcommand`) with persistent/fresh execution scopes, native C++ callback registration, and host-controlled debugging hooks.
- **Embedded Standard Libraries**: Built-in `STDIO`, `Format`, and `Math` libraries available out of the box without imports.
- **Complete V1.0.0 Documentation**: Tutorials, Language Reference, C++ Embedding Guide, CLI Reference, and runnable examples.

---

## What's Included in v1.0.0

### 1. Core Language
- **Types & Values**: `int` (`int64_t`), `float` (`long double`), `bool` (`True` / `False`), `str`, `void`, and `any`.
- **Variables & Constants**: Typed declarations (`SET name<type> = expr`, `SET_CONST name<type> = expr`), reassignment (`SET name = expr`), and explicit variable reads (`GET name`).
- **Expressions & Operators**:
  - Arithmetic: `+`, `-`, `*`, `/`, `%%` (integer division returning `float`), `%` (integer remainder returning `float`), `**` (exponentiation).
  - Unary: `+`, `-`, `!`.
  - Comparison (non-associative): `==`, `!=`, `<`, `>`, `<=`, `>=`.
  - Logical (short-circuiting): `&&`, `||`, `!`.
- **Control Flow**: `IF ... THEN ... [ELSE THEN ...] END`, `WHILE ... THEN ... END`, `FOR <init>; <cond>; <update> THEN ... END`, `BREAK`, and `CONTINUE`.
- **Functions**: `FUNCTION name(params...) -> return_type ... END`, optional parameter defaults, named call arguments (`CALL name arg<type>:expr END`), and `RETURN`.
- **Comments**: Line comments (`// ...`) and non-nested block comments (`/* ... */`).

### 2. Embedded Standard Libraries
- **STDIO**: `print`, `println`, `input`.
- **Format**: `format` with named `{placeholder}` substitution.
- **Math**:
  - **Constants**: `PI`, `E`, `TAU`, `INF`, `NAN`, `INT_MAX`, `INT_MIN`, `FLOAT_MAX`, `FLOAT_MIN`, `FLOAT_EPSILON`.
  - **Functions**: `abs`, `sqrt`, `cbrt`, `sign`, `pow`, `root`, `floor`, `ceil`, `round`, `trunc`, `fmod`, `min`, `max`, `clamp`, `exp`, `exp2`, `log`, `log2`, `log10`, `log1p`, `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `sinh`, `cosh`, `tanh`, `degrees`, `radians`, `isnan`, `isinf`, `isfinite`, `random`, `randint`, `seed_random`.
- **Scope Inspectors**: `__INSPECT_VARS__` and `__INSPECT_SCOPE__`.

### 3. CLI (`valtc`)
- Execute scripts via `-f` / `--file <FILE>` or inline code via `-e` / `--eval <CODE>`.
- Debugging and tracing options: `-d` / `--debug`, `--break <BREAKPOINT...>`, `-l` / `--logs`, and `--log-file` / `--logsf <FILE>`.
- General flags: `-v` / `--version` and `-h` / `--help`.
- See [CLI Reference](./DOCs/cli.md).

### 4. C++20 Embedding & Packaging
- Link via CMake using:
  ```cmake
  find_package(ValtCommand CONFIG REQUIRED)
  target_link_libraries(host PRIVATE ValtCommand::valtcommand)
  ```
- `vltc::Runtime::RunTime` supports `run()`, `run_file()`, `ScopeMode::Persistent` / `ScopeMode::Fresh`, `reset()`, `get_variable()`, `set_variable()`, and `add_external_function()`.
- Non-throwing `RunResult` reporting with error stage, category, message, line, and column.
- `vltc::DevTools::Debugger` support for breakpoints, stepping, custom stop handlers, and tracer event callbacks.
- Cross-platform CI build/test support for Linux, Windows, and macOS (`.github/workflows/CI.yml`), with CPack packaging configuration in `Code/CMakeLists.txt`.
- See [Embedding Guide](./DOCs/Embedding-Guide/README.md).

### 5. Documentation
- [Tutorials](./DOCs/Tutorials/README.md): 15 guided lessons, 2 end-to-end projects, and automated example verification.
- [Language Reference](./DOCs/Language-references/README.md): Lexical structure, EBNF grammar, types, operators, built-in libraries, errors, and debugger events.
- [Embedding Guide](./DOCs/Embedding-Guide/README.md): Installation, runtime/scope/debugger references, API coverage, and consumer examples.

---

## Known Limitations in v1.0.0

- **No `IMPORT` or explicit cast functions**: `IMPORT` statements and `int()` / `float()` / `str()` conversion functions are not supported in `1.0.0`.
- **No recursion or forward calls**: Self-recursion, mutual recursion, and calling a function before its definition are rejected during semantic analysis.
- **Permissive block/control forms**: Top-level `BREAK`, `CONTINUE`, and `RETURN`, non-`void` functions without a `RETURN` on every branch, and nested `FUNCTION` definitions inside blocks are accepted in `1.0.0` and may become errors in `2.0.0`.
- **Numeric conversions & literal bounds**: Assigning or passing a `float` to an `int` truncates toward zero without an error; positive integer literals exceeding `INT_MAX` are not range-checked at parse time.
- **Embedded debugger `exit` command**: The default stop handler's `exit` command calls `std::exit(0)`; embedded hosts should register a custom stop slot.

For full details, see [Language Limitations](./DOCs/Language-references/limitations.md) and [Embedding Limitations](./DOCs/Embedding-Guide/known-limitations.md).

## What's Changed
* Windows tests by @Broo-DevX-Chttps://broo-devx-coder.github.io/ValtCommand/#/1.0.0oder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1
* Embeding guid by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/2
* Tutorials by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/3

## New Contributors
* @Broo-DevX-Coder made their first contribution in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1

**Full Changelog**: https://github.com/Broo-DevX-Coder/ValtCommand/commits/V1.0.0

## What's Changed
* Windows tests by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1
* Embeding guid by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/2
* Tutorials by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/3

## New Contributors
* @Broo-DevX-Coder made their first contribution in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1

**Full Changelog**: https://github.com/Broo-DevX-Coder/ValtCommand/commits/V1.0.0

## What's Changed
* Windows tests by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1
* Embeding guid by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/2
* Tutorials by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/3

## New Contributors
* @Broo-DevX-Coder made their first contribution in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1

**Full Changelog**: https://github.com/Broo-DevX-Coder/ValtCommand/commits/V1.0.0

## What's Changed
* Windows tests by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1
* Embeding guid by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/2
* Tutorials by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/3

## New Contributors
* @Broo-DevX-Coder made their first contribution in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1

**Full Changelog**: https://github.com/Broo-DevX-Coder/ValtCommand/commits/V1.0.0

## What's Changed
* Windows tests by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1
* Embeding guid by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/2
* Tutorials by @Broo-DevX-Coder in https://github.com/Broo-DevX-Coder/ValtCommand/pull/3

## New Contributors
* @Broo-DevX-Coder made their first contribution in https://github.com/Broo-DevX-Coder/ValtCommand/pull/1

**Full Changelog**: https://github.com/Broo-DevX-Coder/ValtCommand/commits/V1.0.0
