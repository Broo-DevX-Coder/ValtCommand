# Contributing to ValtCommand

Thank you for your interest in ValtCommand. Bug reports, fixes, tests, documentation improvements and feature ideas are all welcome. This guide explains how to contribute in a way that keeps the review fast and the project consistent.

## Ways to contribute

- Report a bug
- Suggest a feature or an improvement
- Improve the documentation or fix a typo
- Add or improve tests and language examples
- Fix a bug or implement an accepted feature

## Before you start

- Search the [existing issues](https://github.com/Broo-DevX-Coder/ValtCommand/issues) and pull requests first, to avoid duplicated work.
- For anything larger than a small fix (a new feature, a language change, a refactor), open an issue and describe your idea before writing code. This avoids work on changes that cannot be accepted.
- Small fixes, typo corrections and documentation improvements can go directly to a pull request.

## Reporting a bug

Open an issue and include:

- The ValtCommand version and how you installed it (package, archive or built from source)
- Your operating system, architecture and compiler
- The smallest ValtCommand script or C++ code that reproduces the problem
- The expected result and the actual result, including the full error message

## Suggesting a feature

Open an issue that explains the problem you want to solve, not only the solution. Include a short example of how the feature would be used, in ValtCommand code or in C++ for the embedding API.

## Development setup

Requirements:

- A C++20 compiler (GCC, Clang, Apple Clang or MSVC)
- CMake 3.20 or newer
- Git

Fork the repository, then clone your fork:

```bash
git clone https://github.com/Broo-DevX-Coder/ValtCommand.git
cd ValtCommand
```

Build the project (the CMake project is in the `Code` directory):

```bash
cmake -S Code -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j
```

For development, prefer a Debug build. On GCC and Clang it enables AddressSanitizer and UndefinedBehaviorSanitizer, which catch memory errors and undefined behavior early:

```bash
cmake -S Code -B build-debug -DCMAKE_BUILD_TYPE=Debug
cmake --build build-debug -j
```

See [Installation.md](./DOCs/installation.md) for the full build and install instructions.

## Running the tests

The tests are in `Code/TESTS` and link against an installed copy of ValtCommand, the same way the CI does. From the repository root:

```bash
cmake -S Code -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j
cmake --install build --prefix "$PWD/install"

cmake -S Code/TESTS -B build/tests -DCMAKE_BUILD_TYPE=Release \
  -DVALTC_TESTS_USE_PACKAGE=ON -DCMAKE_PREFIX_PATH="$PWD/install"
cmake --build build/tests -j
ctest --test-dir build/tests --output-on-failure
```

You can also configure `Code/TESTS` without `VALTC_TESTS_USE_PACKAGE`. In that case it builds the library from the sibling `Code` project directly, so you do not need to install it first.

On Windows, run the same commands from a developer terminal for your compiler and add `--config Release` to the build and `ctest` commands when your generator requires it.

All tests must pass before you open a pull request. When you fix a bug, add a test that fails without your fix. When you add or change a language feature, add or update the matching runnable example and its expected result in the test examples.

## Making a change

1. Create a branch from `main` with a short descriptive name, for example `fix-string-escape` or `docs-embedding-typo`.
2. Keep the change focused. One pull request should do one thing. Do not mix refactoring, formatting changes and new features in the same pull request.
3. Follow the style of the surrounding code: naming, indentation, comments and file organization. Match what is already there instead of introducing a new style.
4. Target C++20 and keep the code portable. It must build with GCC, Clang, Apple Clang and MSVC on Linux, macOS and Windows.
5. Update the documentation in the `DOCs` folder when your change affects the language, the command-line tool or the embedding API.
6. Write clear commit messages: a short summary line that says what the change does, followed by a short explanation of why when it is not obvious.

## Opening a pull request

Push your branch to your fork and open a pull request against `main`. In the description:

- Explain what changed and why
- Link the related issue, for example `Fixes #123`
- Describe how you tested the change
- Mention any behavior change that could affect existing users

The CI builds and packages the project on Linux, Windows and macOS, and runs the test suite. A pull request can be merged only when the CI passes. If a check fails, open its log, fix the problem and push again to the same branch.

Maintainers may ask for changes. This is a normal part of the process and is not a rejection of your work.

## Documentation contributions

Documentation lives in the `DOCs` folder. When you edit it:

- Keep the tone professional and concise
- Make sure every code example is correct and runs as written
- Check that every link and file path exists

## Security issues

Do not report security vulnerabilities in public issues. Send the details privately to broodevx@gmail.com, including the affected version and steps to reproduce, and allow reasonable time for a fix before any public disclosure.

## Community expectations

Be respectful and constructive in issues, pull requests and discussions. Assume good intentions, give specific and helpful feedback, and focus on the work rather than the person. Harassment and personal attacks are not accepted.

## License

ValtCommand is released under the MIT License. By submitting a contribution, you agree that it is licensed under the same terms.
