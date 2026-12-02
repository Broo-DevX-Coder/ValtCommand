<p align="center">
  <img src="Assets/logo.png" alt="ValtCommand Logo" width="340" />
</p>

<h1 align="center">ValtCommand</h1>

<p align="center">
  A lightweight, command-style embedded scripting language written in C++20.
</p>

<p align="center">
  <a href="https://github.com/Broo-DevX-Coder/ValtCommand/actions/workflows/CI.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/Broo-DevX-Coder/ValtCommand/CI.yml?branch=main&label=CI" alt="CI Status" />
  </a>
  <a href="https://github.com/Broo-DevX-Coder/ValtCommand/releases/latest">
    <img src="https://img.shields.io/github/v/release/Broo-DevX-Coder/ValtCommand" alt="Latest Release" />
  </a>
  <a href="LICENCE">
    <img src="https://img.shields.io/github/license/Broo-DevX-Coder/ValtCommand" alt="License" />
  </a>
  <a href="https://broo-devx-coder.github.io/ValtCommand">
    <img src="https://img.shields.io/badge/Docs-Website-blue" alt="Documentation Website" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/C%2B%2B-20-00599C" alt="C++20" />
  <img src="https://img.shields.io/badge/CMake-3.20%2B-064F8C" alt="CMake 3.20+" />
  <img src="https://img.shields.io/badge/Linux-supported-informational" alt="Linux" />
  <img src="https://img.shields.io/badge/Windows-supported-informational" alt="Windows" />
  <img src="https://img.shields.io/badge/macOS-supported-informational" alt="macOS" />
</p>

<p align="center">
  <a href="https://github.com/Broo-DevX-Coder/ValtCommand/stargazers">
    <img src="https://img.shields.io/github/stars/Broo-DevX-Coder/ValtCommand" alt="GitHub Stars" />
  </a>
  <a href="https://github.com/Broo-DevX-Coder/ValtCommand/issues">
    <img src="https://img.shields.io/github/issues/Broo-DevX-Coder/ValtCommand" alt="Open Issues" />
  </a>
</p>

<p align="center">
  <a href="#documentation">Documentation</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#embedding-in-c">Embedding</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="#license">License</a>
</p>

---

## Overview

ValtCommand is a lightweight embedded scripting language with an interpreter written in C++. It features an approachable command-style syntax built around explicit keywords such as `CALL` and `SET`, together with simple data types including integers, floating-point numbers, strings, and booleans. You can run `.vlt` scripts from the command line using the `valtc` tool (`--file` or `--eval`) or execute ValtCommand code directly from a plain string inside your C++20 application. Designed for straightforward integration, it exports a clean CMake package target (`ValtCommand::valtcommand`) with no external third-party dependencies for consumers.

### Features

- **Lightweight C++ interpreter:** Compact embedded runtime written in C++ with zero external consumer dependencies.
- **Easy command-style syntax:** Clear keyword-driven statements such as `SET` and `CALL` that are quick to learn and read.
- **Simple data types:** Straightforward support for `int`, `float`, `str`, and `bool` values.
- **Run code from a plain string:** Execute scripts directly from a standard `std::string` in C++ or inline via `valtc --eval`.
- **Easy C++20 integration:** Include `<valtcommand/valtcommand.hpp>` and link `ValtCommand::valtcommand` via CMake.

---

## Quick Start

Save the following script (from [DOCs/Tutorials/examples/07-functions.vlt](DOCs/Tutorials/examples/07-functions.vlt)) as `main.vlt`:

```vlt
FUNCTION double(value<int>)->int
    RETURN GET value * 2
END
FUNCTION announce()->void
    CALL println value<str>:"Ready" END
END
SET answer<int> = CALL double value<int>:21 END
CALL println value<int>:GET answer END
CALL announce END
```

Run it with `valtc`:

```bash
valtc --file main.vlt
```

Expected output (from [DOCs/Tutorials/examples/07-functions.expected](DOCs/Tutorials/examples/07-functions.expected)):

```text
42
Ready
```

You can also evaluate a snippet directly from the command line:

```bash
valtc --eval 'CALL println value<str>:"Hello, ValtCommand!" END'
```

---

## Embedding in C++

The example below (from [DOCs/Embedding-Guide/examples/running.cpp](DOCs/Embedding-Guide/examples/running.cpp)) embeds the interpreter in C++20 and executes ValtCommand code from a string:

```cpp
#include <valtcommand/valtcommand.hpp>
#include <cassert>
#include <fstream>
int main() {
  vltc::Runtime::RunTime rt;
  auto a = rt.run("SET answer<int> = 2 + 3");
  assert(a && rt.get_variable("answer").value == "5");
  std::ofstream("running.vlt") << "SET file_answer<int> = 7";
  auto b = rt.run_file("running.vlt");
  std::remove("running.vlt");
  assert(b && rt.get_variable("file_answer").value == "7");
  auto bad = rt.run("RETURN missing_name");
  assert(!bad);
}
```

Link your host application against the installed package in `CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.20)
project(HostApp LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(ValtCommand CONFIG REQUIRED)

add_executable(host_app main.cpp)
target_link_libraries(host_app PRIVATE ValtCommand::valtcommand)
```

---

## Installation

### Requirements

- **C++ compiler:** A compiler supporting C++20.
- **CMake:** Version 3.20 or newer.
- **Build dependencies:** None externally. Third-party headers used by the implementation (`CLI11`, `fmt`, and `nlohmann/json`) are vendored under `Code/libraries/`, and package consumers have no external `find_dependency` requirements.
- **Packaging tools (optional, only for CPack):** `rpm` (Linux RPM), `dpkg` tools (Linux DEB), and `NSIS` (Windows installer).

### Tested Compilers

Based on the [CI workflow](.github/workflows/CI.yml):

| Platform | Compiler |
|---|---|
| Linux | GCC 13 |
| Windows | MSVC |
| macOS | Apple Clang |

### Pre-built Packages

Release archives and installers for all supported platforms are available on [GitHub Releases](https://github.com/Broo-DevX-Coder/ValtCommand/releases), matching the CPack generators configured in [Code/CMakeLists.txt](Code/CMakeLists.txt):

- **Windows:** `ZIP` archive and `NSIS` installer (`.exe`)
- **macOS:** `TGZ` archive (`.tar.gz`) and `DragNDrop` disk image (`.dmg`)
- **Linux:** `TGZ` archive (`.tar.gz`), `DEB` package (`.deb`), and `RPM` package (`.rpm`)

### Build from Source & Package with CPack

#### Linux

```bash
git clone https://github.com/Broo-DevX-Coder/ValtCommand.git
cd ValtCommand

cmake -S Code -B build/release -DCMAKE_BUILD_TYPE=Release
cmake --build build/release -j
sudo cmake --install build/release
```

To install into a custom prefix instead of the system directory:

```bash
cmake --install build/release --prefix /path/to/install
```

To generate `TGZ`, `DEB`, and `RPM` packages via CPack (ensure `rpm` is installed for RPM generation):

```bash
cd build/release
cpack -C Release
```

#### Windows

Run from a Visual Studio Developer PowerShell (with MSVC and Ninja available):

```powershell
git clone https://github.com/Broo-DevX-Coder/ValtCommand.git
cd ValtCommand

cmake -S Code -B build/release -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build/release -j --config Release
cmake --install build/release --prefix C:\valtcommand --config Release
```

To generate `ZIP` and `NSIS` packages via CPack (requires NSIS):

```powershell
cd build/release
cpack -C Release
```

#### macOS

```bash
git clone https://github.com/Broo-DevX-Coder/ValtCommand.git
cd ValtCommand

cmake -S Code -B build/release -DCMAKE_BUILD_TYPE=Release
cmake --build build/release -j$(sysctl -n hw.ncpu)
sudo cmake --install build/release
```

To install into a custom prefix instead of the system directory:

```bash
cmake --install build/release --prefix /path/to/install
```

To generate `TGZ` and `DragNDrop` (`.dmg`) packages via CPack:

```bash
cd build/release
cpack -C Release
```

---

## Documentation

Full online documentation is available at [https://broo-devx-coder.github.io/ValtCommand](https://broo-devx-coder.github.io/ValtCommand).

Local documentation sections in this repository:

- [Language Reference](DOCs/Language-references/README.md) — lexical structure, grammar, types, variables, statements, expressions, functions, loops, built-in functions, and errors.
- [Tutorials](DOCs/Tutorials/README.md) — step-by-step lessons covering `.vlt` scripts, the CLI, and C++ embedding.
- [Embedding Guide](DOCs/Embedding-Guide/README.md) — installation, running scripts from C++, reading results, native functions, and debugger integration.
- [CLI Reference](DOCs/cli.md) — `valtc` options, breakpoints, output streams, and exit codes.

---

## Contributing

Contributions and bug reports are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting pull requests, and open issues on the [GitHub Issues](https://github.com/Broo-DevX-Coder/ValtCommand/issues) page.

---

## License

ValtCommand is licensed under the MIT License. See [LICENCE](LICENCE) for details.

---

## Author & Contact

- **GitHub:** [Broo-DevX-Coder](https://github.com/Broo-DevX-Coder)
- **LinkedIn:** [Samy Ben Berna](https://www.linkedin.com/in/samy-ben-berna-847183390/)
- **X:** [@BrooDevX](https://x.com/BrooDevX)
