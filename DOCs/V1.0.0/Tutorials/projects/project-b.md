# Project B: embed the score helper in C++

Skip this if you already know how to call a library from a C++ program.

## Goal and prerequisites

Run the same score calculation from a C++ app using the installed ValtCommand package. You need C++20, CMake, and an installed ValtCommand 1.0.0 package. Embedding the runtime in a C++ app is currently the way to ship a standalone program; there is no ValtCommand script bundler. The host program still needs the ValtCommand library available at runtime.

## Example

The tested source is [`project-b.cpp`](project-b.cpp). It runs the score script with `runtime.run`, checks the result, and reads the global `total` from the runtime. It prints `Combined score: 20`.

Configure with `find_package(ValtCommand CONFIG REQUIRED)` and link `ValtCommand::valtcommand`. This folder's CMake project includes the lesson 13–15 examples and this project. Build it against your install prefix, then run CTest; the `project-b` test checks the result.

## Common mistakes

- Set `CMAKE_PREFIX_PATH` to the prefix where ValtCommand was installed.
- Check the `RunResult` before reading the variable.
- The host app needs the ValtCommand runtime library at launch, following the platform's normal library search rules.

## Known limitations

There is no PyInstaller-like packaging tool for `.vlt` files. A `.vlt` script run by `valtc` requires `valtc` installed. Embedding the runtime in a C++ app is currently the way to ship a standalone program, with the ValtCommand library included or installed appropriately.

## Going deeper (optional)

[Embedding installation guide](../../Embedding-Guide/installation.md)
