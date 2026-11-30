# C++ embedding: run ValtCommand

Skip this if you already know how to call an installed C++ library from CMake.

## Goal

Create a C++ runtime, run source text, and read both a successful result and an error.

## Prerequisites

A C++20 compiler, CMake, and the installed ValtCommand package; see the [requirements in the README](README.md#requirements).

## How it works

Include `<valtcommand/valtcommand.hpp>` and create `vltc::Runtime::RunTime`. `runtime.run(source)` parses, analyzes, and executes source text, then returns a `RunResult`; script errors are returned instead of thrown. The result has `ok`, `value`, `type`, and `error`. Check `ok` before using a result. For an ordinary top-level statement, `value` and `type` can be empty; after an assignment, use `runtime.get_variable(name)` to read the global value and its type.

The CMake package exports `ValtCommand::valtcommand`. A minimal consumer target uses `find_package(ValtCommand CONFIG REQUIRED)`, adds an executable, requests C++20, and links that target. Set `CMAKE_PREFIX_PATH` to the ValtCommand install prefix when configuring. For building ValtCommand itself from source, use the [Embedding Guide installation instructions](../Embedding-Guide/installation.md).

When `run()` fails, `result.error.type` and `result.error.message` carry the diagnostic. For `run(source)`, no file path is attached; the CLI’s formatted source excerpt is not printed by the C++ API.

## Minimal CMakeLists.txt

This consumer setup is saved as [`cpp/minimal-consumer/CMakeLists.txt`](cpp/minimal-consumer/CMakeLists.txt):

```cmake
cmake_minimum_required(VERSION 3.20)
project(host LANGUAGES CXX)
find_package(ValtCommand CONFIG REQUIRED)
add_executable(host ../../examples/13-cpp-run.cpp)
target_compile_features(host PRIVATE cxx_std_20)
target_link_libraries(host PRIVATE ValtCommand::valtcommand)
enable_testing()
add_test(NAME host COMMAND host)
```

**Expected output — CTest:**
```text
100% tests passed, 0 tests failed out of 1
```

**What each line does**

- Lines 1–3 select CMake, declare the C++ project, and locate the installed ValtCommand package.
- Line 4 builds the C++ example as `host`.
- Lines 5–6 require C++20 and link the exported package target.
- Lines 7–8 register the program as a test so CTest runs it.

## Runnable example

This complete program is also in [`examples/13-cpp-run.cpp`](examples/13-cpp-run.cpp).

```cpp
#include <valtcommand/valtcommand.hpp>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    auto result = runtime.run("SET answer<int> = 2 + 3");
    if (!result) return 1;
    auto answer = runtime.get_variable("answer");
    if (!answer || answer.value != "5" || answer.type != "int") return 2;
    std::cout << "answer=" << answer.value << '\n';
    auto bad = runtime.run("SET i<int> = \"55\"");
    if (bad || bad.error.type != "TypeError" || bad.error.message != "expected 'int', got 'str'") return 3;
    std::cout << bad.error.type << ": " << bad.error.message << '\n';
}
```

**Expected output — Standard output:**
```text
answer=5
TypeError: expected 'int', got 'str'
```

**What each line does**

- The runtime executes a typed assignment and returns a success result.
- `get_variable` reads the global `answer` as text and reports its type.
- The second run intentionally assigns a string to an integer; the host checks and prints the returned error type and message.

**Build and run:** Run the minimal consumer in one line: `cmake -S DOCs/V1.0.0/Tutorials/cpp/minimal-consumer -B build/tutorial-host -DCMAKE_PREFIX_PATH=/your/install/prefix && cmake --build build/tutorial-host && ctest --test-dir build/tutorial-host --output-on-failure`.

## Common mistakes

- Reading `result.value` after an assignment when the result is an empty top-level value; use `get_variable("answer")` for a global.
- Ignoring a failed `RunResult`; check it before reading a value or error field.
- Forgetting `CMAKE_PREFIX_PATH` when the package is outside CMake’s normal search paths.

## Next lesson

[Native functions](14-native-functions.md)

## Going deeper (optional)

[Embedding guide: running code](../Embedding-Guide/running-code.md)
