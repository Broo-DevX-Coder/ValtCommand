# ValtCommand V1.0.0 Tutorials

These short tutorials teach the language, the `valtc` command-line tool, and the C++ embedding API. Each lesson includes its own rules, example, expected output, and common mistakes. Examples can be run from this folder with the real V1.0.0 `valtc` binary.

## Run the examples

From the repository root, run:

```sh
bash DOCs/V1.0.0/Tutorials/run_examples.sh
```

For an individual script, use `Code/build/bin/valtc --file DOCs/V1.0.0/Tutorials/examples/01-first-script.vlt`. To try a command directly, use `valtc --eval 'CALL println value<str>:"Hello" END'`. Some lessons deliberately demonstrate a failure or an interactive debugger stop; the script runner checks their documented output and exit status.

The C++ examples use the installed package with `find_package(ValtCommand CONFIG REQUIRED)`. Configure the `cpp` directory with `-DCMAKE_PREFIX_PATH=/your/install/prefix`, then build and run `ctest --test-dir build/tutorials-cpp --output-on-failure`.

## Reading paths

- **New to programming:** lessons 01–08 in order, then project A.
- **Programmer new to ValtCommand:** skim 01, then 02–10 and 12; use 11 if you need tracing.
- **Host-app developers:** 13–15, then project B; consult 08 and 10 when the script uses built-ins or logical expressions.

The lessons are self-contained. The reference link at the end of each lesson is optional extra detail.

## Projects

- [Project A: a command-line score helper](projects/project-a.md) — a `.vlt` script that needs `valtc` installed.
- [Project B: embed the same tool in C++](projects/project-b.md) — package consumer example and CTest target.
