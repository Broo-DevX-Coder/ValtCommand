# Project B: run Project A from C++

Skip this if you already know how a C++ host can call a library and read a file.

## Goal and prerequisites

Run the exact same `examples/project-a.vlt` script from a C++ host. You need an installed ValtCommand package, a C++20 compiler, and CMake. `input()` writes its prompt to `std::cout` and reads one line from `std::cin`; piping a name into this host therefore feeds the script’s normal input.

## Example

This host reads the source file, passes its contents to `runtime.run`, reports script failures to standard error, and reads the resulting globals with `get_variable`.

```cpp
#include <valtcommand/valtcommand.hpp>
#include <fstream>
#include <iostream>
#include <iterator>
#include <sstream>
#include <string>

int main(int argc, char** argv) {
    if (argc != 2) {
        std::cerr << "Usage: project_b <script.vlt>\n";
        return 2;
    }
    std::ifstream file(argv[1]);
    if (!file) {
        std::cerr << "Cannot open script: " << argv[1] << '\n';
        return 2;
    }
    const std::string source{std::istreambuf_iterator<char>(file), {}};
    vltc::Runtime::RunTime runtime;
    std::ostringstream script_output;
    auto* original_output = std::cout.rdbuf(script_output.rdbuf());
    const auto result = runtime.run(source);
    std::cout.rdbuf(original_output);
    if (!result) {
        std::cerr << "Script failed (" << result.error.type << "): "
                  << result.error.message << '\n';
        return 1;
    }
    const auto name = runtime.get_variable("name");
    const auto total = runtime.get_variable("total");
    const auto grade = runtime.get_variable("grade_text");
    const auto message = runtime.get_variable("message");
    if (!name || !total || !grade || !message) {
        const auto* failed = !name ? &name : !total ? &total : !grade ? &grade : &message;
        std::cerr << "Could not read script result: " << failed->error.type << ": "
                  << failed->error.message << '\n';
        return 1;
    }
    std::cout << script_output.str();
}
```

For a standalone `Tutorials/cpp/CMakeLists.txt`, link the installed target and point to the host source file:

```cmake
cmake_minimum_required(VERSION 3.20)
project(ProjectB LANGUAGES CXX)
find_package(ValtCommand CONFIG REQUIRED)
add_executable(project_b ../projects/project-b.cpp)
target_compile_features(project_b PRIVATE cxx_std_20)
target_link_libraries(project_b PRIVATE ValtCommand::valtcommand)
```

From the repository root, configure, build, and run it:

```sh
cmake -S DOCs/V1.0.0/Tutorials/cpp -B build/tutorials-cpp -DCMAKE_PREFIX_PATH=/usr/local
cmake --build build/tutorials-cpp --config Release
printf 'Sara\n' | build/tutorials-cpp/project_b DOCs/V1.0.0/Tutorials/examples/project-a.vlt
```

**Expected output — Standard output:**

```text
Your name: Sara: total 160, grade A
```

**What each line does**

- Lines 1–6 include the public API and tools for reading the script file and capturing script output.
- Lines 7–17 check the command-line path and load all script text into `source`.
- Lines 19–27 create the runtime, capture its standard output, run the script, restore the host stream, and report the runtime error’s type and message if it fails.
- Lines 28–37 read the script’s `name`, `total`, `grade_text`, and `message` variables, check each result, and forward the captured script output once.

## Runtime library when shipping

The installed target is shared (`SHARED` in the package build), so this package does not provide a static library target. On Linux, the installed files are `libvaltcommand.so.1` and its versioned file `libvaltcommand.so.1.0.0`; ship the `.so.1` link and its target file in a `lib` folder beside the app, or copy them beside the executable. Set the host install RPATH to `$ORIGIN;$ORIGIN/../lib` so the loader checks those locations. With this layout, I built and ran the host from a temporary folder containing only the executable and those two library files; the loader resolved `libvaltcommand.so.1` from beside the executable. On macOS, the versioned shared library names follow `libvaltcommand.1.dylib` (with the versioned target) and use `@loader_path` and `@loader_path/../lib`. On Windows, ship `valtcommand.dll` beside the `.exe` so normal DLL search can find it. The package’s platform RPATH/DLL search guidance is in the [installation guide](../../Embedding-Guide/installation.md).

Embedding this runtime in a C++ app is currently the way to ship a standalone program. There is no tool to bundle a `.vlt` script by itself.

## Common mistakes

- Pass the same script file that Project A uses; the host does not rewrite or replace it.
- Keep the installed ValtCommand library in a location the platform loader can find.
- Check `RunResult` before reading script variables.

## Going deeper (optional)

[Embedding installation guide](../../Embedding-Guide/installation.md)
