# Run ValtCommand from C++

Skip this if you already know C++ basics and a CMake package installation.

## Goal

Create a runtime and run source text from a host program.

## Prerequisites

C++ basics and a cmake package installation. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

Include `<valtcommand/valtcommand.hpp>` and create `vltc::Runtime::RunTime`. Call `runtime.run(source)` to execute ValtCommand text. The returned result converts to true when execution succeeds. A top-level assignment can be read with `get_variable(name)`, whose value is text. The package target is `ValtCommand::valtcommand`; CMake finds it with `find_package(ValtCommand CONFIG REQUIRED)`. The C++ example in this lesson is built by the tutorial CMake project.

## Runnable example

**Runnable example:** This complete C++ program is also saved as [`examples/13-cpp-run.cpp`](examples/13-cpp-run.cpp).

```cpp
#include <valtcommand/valtcommand.hpp>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    auto result = runtime.run("SET answer<int> = 2 + 3");
    if (!result) return 1;
    std::cout << runtime.get_variable("answer").value << "\n";
}
```

**Run it:** Configure the tutorial CMake folder with `-DCMAKE_PREFIX_PATH` set to the ValtCommand install prefix, build, then run CTest.

## Common mistakes

- Do not assume a successful `run` means your script printed a value; read a global with `get_variable` when you need the result.
- The host API reports parse and runtime failures in `RunResult`; check the result before using the value.

## Next lesson

[14 Native Functions](14-native-functions.md)

## Going deeper (optional)

[Full reference: Embedding-Guide/running-code.md](../Embedding-Guide/running-code.md)
