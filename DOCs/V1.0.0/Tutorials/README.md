# ValtCommand V1.0.0 Tutorials

These tutorials teach the language, the `valtc` command-line tool, and the C++ embedding API. Each lesson contains the rules, a runnable example, expected output, and common mistakes needed to complete that lesson. The final reference link in each lesson is optional.

## Table of contents

### Part 1: Basics

1. [Run your first script](01-first-script.md)
2. [Values and types](02-values-and-types.md)
3. [Variables with SET and GET](03-variables.md)
4. [Operators and precedence](04-operators.md)
5. [Conditions with IF and ELSE](05-conditions.md)
6. [Repeat work with loops](06-loops.md)
7. [Write and call functions](07-functions.md)

### Part 2: ValtCommand specifics

8. [Built-in functions](08-built-in-functions.md)
9. [Error messages](09-error-messages.md)
10. [Short-circuit logic and known limitations](10-short-circuit.md)
11. [Debugger and tracer](11-debugger.md)
12. [CLI options](12-cli-options.md)

### Part 3: C++ embedding

13. [C++ embedding: run ValtCommand](13-cpp-run.md)
14. [C++ embedding: native functions](14-native-functions.md)
15. [C++ embedding: host results and debugger](15-host-debugger.md)

### Final projects

- [Project A: a command-line score helper](projects/project-a.md)
- [Project B: embed the score helper in C++](projects/project-b.md)

## Requirements

For language examples, install the ValtCommand 1.0.0 distribution and make its `valtc` executable available on your `PATH`. In a repository build, the executable is at `Code/build/bin/valtc`. The `valtc --file` and `valtc --eval` commands shown in the lessons run the examples directly.

For C++ lessons, consumers need the installed ValtCommand package, a C++20 compiler, and CMake. The package provides `ValtCommand::valtcommand`; set `CMAKE_PREFIX_PATH` to the installation prefix when configuring a consumer. `fmt` is header-only and vendored; `nlohmann_json` is not required by package consumers. For building ValtCommand from source, see the [Embedding Guide installation page](../Embedding-Guide/installation.md).

ValtCommand has no PyInstaller-like tool. A `.vlt` script cannot be bundled as a standalone executable and requires `valtc` installed. Embedding ValtCommand in a C++ application is currently the way to ship a standalone program, with the runtime library available to that application.

## Run examples

From the repository root, run:

```sh
bash DOCs/V1.0.0/Tutorials/run_examples.sh
```

This uses `Code/build/bin/valtc` by default; set `VALTC=/path/to/valtc` to use another V1.0.0 binary. The script checks normal output, error text and exit codes, debugger output, no-argument behavior, and wrong-path behavior. To run one script, use `Code/build/bin/valtc --file DOCs/V1.0.0/Tutorials/examples/01-first-script.vlt`.

For the C++ examples, configure against the installed package, then build and run CTest:

```sh
cmake -S DOCs/V1.0.0/Tutorials/cpp -B build/tutorials-cpp -DCMAKE_PREFIX_PATH=/your/install/prefix
cmake --build build/tutorials-cpp
ctest --test-dir build/tutorials-cpp --output-on-failure
```

## Reading paths

- **New to programming:** lessons 01–08 in order, then project A.
- **Programmer new to ValtCommand:** lesson 01, then 02–10 and 12; use 11 for debugging.
- **Host-app developers:** lessons 13–15, then project B; consult 08 and 10 if scripts use built-ins or logical expressions.
