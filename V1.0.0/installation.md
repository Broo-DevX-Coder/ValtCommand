# Installing ValtCommand

ValtCommand ships as a command-line tool (`valtc`) and as a C++20 library. Every release provides prebuilt packages for Linux, macOS and Windows, and the project can also be built from source with CMake.

Use the table of contents to jump to your system.

- [Choose a package](#choose-a-package)
- [Verify the download](#verify-the-download)
- [Linux](#linux)
- [macOS](#macos)
- [Windows](#windows)
- [Build from source](#build-from-source)
- [Use ValtCommand in a C++ project](#use-valtcommand-in-a-c-project)
- [Check the installation](#check-the-installation)
- [Uninstall](#uninstall)
- [Troubleshooting](#troubleshooting)

## Choose a package

All packages are published on the [Releases page](https://github.com/Broo-DevX-Coder/ValtCommand/releases). In the file names below, `<version>` is the release number, for example `1.0.0`.

| System | Architecture | Package | File name |
|---|---|---|---|
| Debian, Ubuntu and derivatives | x86_64 | DEB | `valtcommand_<version>_amd64.deb` |
| Debian, Ubuntu and derivatives | ARM64 | DEB | `valtcommand_<version>_arm64.deb` |
| Fedora, RHEL and derivatives | x86_64 | RPM | `valtcommand-<version>-1.x86_64.rpm` |
| Fedora, RHEL and derivatives | ARM64 | RPM | `valtcommand-<version>-1.aarch64.rpm` |
| Any Linux | x86_64 | Archive | `ValtCommand-<version>-Linux-x86_64.tar.gz` |
| Any Linux | ARM64 | Archive | `ValtCommand-<version>-Linux-aarch64.tar.gz` |
| macOS (Apple Silicon) | ARM64 | Disk image | `ValtCommand-<version>-Darwin-arm64.dmg` |
| macOS (Apple Silicon) | ARM64 | Archive | `ValtCommand-<version>-Darwin-arm64.tar.gz` |
| macOS (Intel) | x86_64 | Disk image | `ValtCommand-<version>-Darwin-x86_64.dmg` |
| macOS (Intel) | x86_64 | Archive | `ValtCommand-<version>-Darwin-x86_64.tar.gz` |
| Windows | x64 | Installer | `ValtCommand-<version>-Windows-AMD64.exe` |
| Windows | x64 | Archive | `ValtCommand-<version>-Windows-AMD64.zip` |
| Windows | ARM64 | Installer | `ValtCommand-<version>-Windows-ARM64.exe` |
| Windows | ARM64 | Archive | `ValtCommand-<version>-Windows-ARM64.zip` |

To find your architecture:

| Command | Output | Architecture |
|---|---|---|
| `uname -m` (Linux, macOS) | `x86_64` | x86_64 |
| `uname -m` (Linux, macOS) | `aarch64` or `arm64` | ARM64 |
| `echo %PROCESSOR_ARCHITECTURE%` (Windows) | `AMD64` | x64 |
| `echo %PROCESSOR_ARCHITECTURE%` (Windows) | `ARM64` | ARM64 |

## Verify the download

Each release includes a `SHA256SUMS.txt` file with the SHA-256 checksum of every package. Download it next to your package and check that they match before installing.

Linux:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

macOS:

```bash
shasum -a 256 <file> | grep "$(grep <file> SHA256SUMS.txt | cut -d' ' -f1)"
```

Windows (PowerShell):

```powershell
Get-FileHash .\<file> -Algorithm SHA256
```

On Linux the first command prints `OK` for every file it checked. On macOS and Windows, compare the printed hash with the line of the same file in `SHA256SUMS.txt`. If the values differ, delete the file and download it again.

## Linux

Pick the method that matches your distribution. Replace `<version>` with the release number.

### Debian, Ubuntu and derivatives (DEB)

```bash
sudo apt install ./valtcommand_<version>_amd64.deb
```

Use the `arm64` file on ARM machines. `apt` installs the required system dependencies automatically.

### Fedora, RHEL and derivatives (RPM)

```bash
sudo dnf install ./valtcommand-<version>-1.x86_64.rpm
```

Use the `aarch64` file on ARM machines.

### Any distribution (archive)

Use the archive when your distribution has no DEB or RPM support, or when you do not want to install system-wide.

```bash
mkdir -p ~/valtcommand
tar -xzf ValtCommand-<version>-Linux-x86_64.tar.gz -C ~/valtcommand
```

The extracted folder contains the `bin`, `lib` and `include` directories. Add `bin` to your `PATH`, for example in `~/.bashrc`:

```bash
export PATH="$HOME/valtcommand/<extracted-folder>/bin:$PATH"
```

`valtc` finds `libvaltcommand` through its relative runtime path, so the `bin` and `lib` directories must stay together.

## macOS

Download the file that matches your Mac: `arm64` for Apple Silicon (M1 and later) and `x86_64` for Intel Macs.

### Archive (recommended)

```bash
mkdir -p ~/valtcommand
tar -xzf ValtCommand-<version>-Darwin-arm64.tar.gz -C ~/valtcommand
export PATH="$HOME/valtcommand/<extracted-folder>/bin:$PATH"
```

Add the `export` line to `~/.zshrc` to keep it in every new terminal.

### Disk image (DMG)

1. Open `ValtCommand-<version>-Darwin-<arch>.dmg`.
2. Copy its content to a folder of your choice.
3. Add the `bin` folder from that location to your `PATH`, as shown above.

## Windows

Download the file that matches your processor: `AMD64` for most PCs and `ARM64` for ARM devices.

### Installer (EXE)

1. Run `ValtCommand-<version>-Windows-AMD64.exe`.
2. Follow the installer pages. Choose the option that adds ValtCommand to the `PATH` if you want to run `valtc` from any terminal.
3. Open a new terminal so the updated `PATH` is loaded.

### Archive (ZIP)

1. Extract `ValtCommand-<version>-Windows-AMD64.zip` to a folder, for example `C:\ValtCommand`.
2. Add its `bin` folder to your `PATH`, or run `valtc.exe` using its full path.

Keep `valtc.exe` and the library files in the same `bin` folder.

## Build from source

Requirements:

- A C++20 compiler (GCC, Clang, Apple Clang or MSVC)
- CMake 3.20 or newer

The CMake project is in the `Code` directory.

```bash
git clone https://github.com/Broo-DevX-Coder/ValtCommand.git
cd ValtCommand

cmake -S Code -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j
cmake --install build --prefix "$HOME/valtcommand"
```

The last command copies `valtc`, the library, the headers and the CMake package files into the chosen prefix. Use `--prefix /usr/local` (with `sudo`) for a system-wide installation. On Windows with MSVC, add `--config Release` to the build and install commands.

To create the same packages as the releases, run CPack from the build directory:

```bash
cd build
cpack -C Release
```

CPack produces TGZ, DEB and RPM on Linux, TGZ and DMG on macOS, and ZIP and NSIS installer on Windows. DEB and RPM generation requires `dpkg` and `rpm` on the build machine, and the NSIS installer requires NSIS.

## Use ValtCommand in a C++ project

After installation, any CMake project can use the library through its package files.

```cmake
cmake_minimum_required(VERSION 3.20)
project(MyApp LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(ValtCommand CONFIG REQUIRED)

add_executable(my_app main.cpp)
target_link_libraries(my_app PRIVATE ValtCommand::valtcommand)
```

If you installed to a custom location, such as a home directory or an extracted archive, tell CMake where to look:

```bash
cmake -S . -B build -DCMAKE_PREFIX_PATH="$HOME/valtcommand"
```

For running code from a string, registering native functions, the debugger and the full runtime API, see the [Embedding Guide](Embedding-Guide//README.md). It includes a dedicated installation page for embedding on Linux, macOS and Windows.

## Check the installation

Print the help text:

```bash
valtc --help
```

Run a one-line script:

```bash
valtc --eval "CALL println value<str>:'Hello world!' END"
```

Expected output:

```text
Hello world!
```

## Uninstall

| Installed with | Command |
|---|---|
| DEB | `sudo apt remove valtcommand` |
| RPM | `sudo dnf remove valtcommand` |
| Windows installer | Open Settings, Apps, find ValtCommand and select Uninstall |
| Archive, ZIP or DMG | Delete the folder you extracted or copied, and remove its `bin` folder from your `PATH` |
| `cmake --install` | Delete the files listed in `install_manifest.txt` inside your build directory |

## Troubleshooting

**`valtc: command not found`**
The `bin` folder is not in your `PATH`. Add it and open a new terminal.

**`libvaltcommand` cannot be found when starting `valtc`**
The executable was moved away from the `lib` folder next to it. Keep the extracted structure unchanged, or reinstall with the DEB, RPM or installer package.

**"Exec format error" or "bad CPU type" when starting `valtc`**
The package architecture does not match your machine. Check it with the commands in [Choose a package](#choose-a-package) and download the matching file.

**Windows shows a SmartScreen warning**
The installer is not code-signed. Select More info, then Run anyway, after verifying the checksum as shown in [Verify the download](#verify-the-download).

**macOS refuses to open a downloaded file**
Gatekeeper blocks files that are not notarized. Right-click the file and select Open, or remove the quarantine flag with `xattr -d com.apple.quarantine <file>`.

**CMake cannot find ValtCommand**
Set `CMAKE_PREFIX_PATH` to the installation prefix, as shown in [Use ValtCommand in a C++ project](#use-valtcommand-in-a-c-project).