# C++ embedding: native functions

Skip this if you already know how to register a C++ callback with a scripting runtime.

## Goal

Register C++ functions that a ValtCommand script can call, with matching runtime types and useful failures.

## Prerequisites

Lesson 13, or familiarity with C++ lambdas and the ValtCommand runtime.

## How it works

`add_external_function(callback, name, return_type, arguments, is_any)` registers the function. Each map entry is a named `ExternalFunctionArgument`:

| Field | Meaning |
|---|---|
| `type` | Declared ValtCommand parameter type, such as `int` or `str`. |
| `is_const` | Constant metadata for the parameter; callback arguments arrive as values in a map, so this flag does not give the callback a way to change the caller’s variable. |
| `is_required` | Requires the caller to provide this named argument. |
| `is_any` | For this one parameter, accepts a value of any runtime type instead of enforcing `type`. |
| `default_value` | Value used if an optional argument is omitted. |

The separate final `is_any` parameter to `add_external_function` controls whether the function accepts extra named arguments beyond those in its map. For example, Format uses this function-level flag so `format` can receive placeholders such as `name` and `score`; an `ExternalFunctionArgument.is_any` flag on one parameter does not enable extra argument names.

The callback’s `Value` alternatives map to language types like this:

| ValtCommand type | C++ callback value |
|---|---|
| `int` | `std::int64_t` |
| `float` | `long double` |
| `str` | `std::string` |
| `bool` | `bool` |
| `void` | `std::monostate` |

Set `success = true` and put the value in `value` on success. For a failure, set `success = false`, `error_info.type`, and either `error_info.message` or `Message`; the runtime uses `Message` if the error-info message is empty. `Message` is not required when the diagnostic is in `error_info.message`. The host receives the type and message through `RunResult.error`.

## Runnable example

This short example registers one `int` argument and returns a typed failure. The CTest program in [`examples/14-native-functions.cpp`](examples/14-native-functions.cpp) also checks all five return types, an `any`-typed argument, and a function accepting extra named arguments.

```cpp
#include <valtcommand/valtcommand.hpp>
#include <cstdint>
#include <iostream>
#include <variant>
int main() {
    vltc::Runtime::RunTime runtime;
    using Argument = vltc::Runtime::ExternalFunctionArgument;
    using Result = vltc::ReturnResult<vltc::Value>;
    Argument x{"int", false, true, false, int64_t{0}};
    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = false;
        out.Message = "x must not be negative";
        out.error_info.type = "ValueError";
        return out;
    }, "check", "int", {{"x", x}});
    const auto result = runtime.run("CALL check x<int>:-1 END");
    if (result) return 1;
    std::cout << result.error.type << ": " << result.error.message << '\n';
}
```

**Expected output — Standard output:**

```text
ValueError: x must not be negative
```

**What each line does**

- The `Argument` record declares the required script argument `x<int>`.
- The callback marks failure, supplies a message and error type, and returns the result.
- The script call stops with a failure; the host checks `RunResult` and prints its type and message.
- The tested CTest example also confirms that float, string, bool, and void callbacks use the C++ types listed above.

**Build and run:** Configure and build the tutorial CMake project, then run `ctest --test-dir build/tutorials-cpp --output-on-failure`. Its `14-native-functions` test checks each callback type and failure output.

## Common mistakes

- The argument label in the script must match the name in the registered map.
- Return the C++ variant that matches the declared ValtCommand result type.
- Set an error type as well as a message if the host needs a categorized failure.

## Next lesson

[Host results and debugger](15-host-debugger.md)

## Going deeper (optional)

[Embedding guide: native functions](../Embedding-Guide/native-functions.md)
