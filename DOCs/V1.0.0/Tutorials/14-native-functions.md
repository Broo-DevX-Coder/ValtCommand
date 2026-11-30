# C++ embedding: native functions

Skip this if you already know how to register a C++ callback with a scripting runtime.

## Goal

Register a host callback, call it from ValtCommand, and return a host-side error safely.

## Prerequisites

Lesson 13, or familiarity with C++ lambdas and the ValtCommand runtime.

## How it works

`add_external_function` registers a callback, its script-visible name, return type, and argument map. Each argument description is an `ExternalFunctionArgument` with five fields:

| Field | Meaning |
|---|---|
| `type` | Declared ValtCommand type name, such as `int` or `str`. |
| `is_const` | Whether the script argument is constant. |
| `is_required` | Whether the caller must provide the argument. |
| `is_any` | Whether the argument accepts any runtime value type. |
| `default_value` | The value used when an optional argument is omitted. |

The callback receives `ExternalFunInType`; `arguments` maps argument names to `Value`s. A `Value` uses these C++ alternatives: `int` → `std::int64_t`, `float` → `long double`, `str` → `std::string`, `bool` → `bool`, and `void` → `std::monostate`. Include `<cstdint>`, `<string>`, and `<variant>` as needed. Match a callback’s returned variant to its declared result type.

For success, return `ReturnResult<Value>` with `success = true` and `value` set. For failure, set `success = false`, `Message`, and `error_info.type` / `error_info.message`. The call fails in script; the host receives an unsuccessful `RunResult` whose `error.type` and `error.message` contain the callback diagnostic. The `is_any` flag allows extra named arguments for a function such as `format`; an `any` argument alone does not make operations like arithmetic on that value type-generic.

## Runnable example

The complete, tested host program is [`examples/14-native-functions.cpp`](examples/14-native-functions.cpp). It registers `increment(x<int>)`, which returns 5 for input 4, and rejects negative values with `ValueError`.

```cpp
#include <valtcommand/valtcommand.hpp>
#include <cstdint>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    vltc::Runtime::ExternalFunctionArgument x{"int", false, true, false, int64_t{0}};
    runtime.add_external_function([](vltc::ExternalFunInType in) {
        vltc::ReturnResult<vltc::Value> out;
        auto value = std::get<int64_t>(in.arguments.at("x"));
        if (value < 0) {
            out.success = false;
            out.Message = "x must not be negative";
            out.error_info.type = "ValueError";
            out.error_info.message = out.Message;
            return out;
        }
        out.success = true;
        out.value = value + int64_t{1};
        return out;
    }, "increment", "int", {{"x", x}});
    auto result = runtime.run("SET answer<int> = CALL increment x<int>:4 END");
    if (!result || runtime.get_variable("answer").value != "5") return 1;
    auto bad = runtime.run("CALL increment x<int>:-1 END");
    if (bad || bad.error.type != "ValueError" || bad.error.message != "x must not be negative") return 2;
    std::cout << "answer=5\n" << bad.error.type << ": " << bad.error.message << '\n';
}
```

**Expected output — Standard output:**
```text
answer=5
ValueError: x must not be negative
```

**What each line does**

- The host describes required parameter `x` as an `int` argument.
- The callback reads the named value and either returns an `int64_t` success or a `ValueError` failure.
- The host checks the successful result and then checks the failed script call’s returned diagnostic.

**Build and run:** Build the tutorial project and run `ctest --test-dir build/tutorials-cpp --output-on-failure`; the `14-native-functions` test checks both paths.

## Common mistakes

- The argument name in the script must be `x`, matching the registered map key.
- `std::int64_t` is the runtime representation of ValtCommand `int`; returning a different variant does not match the declared type.
- A failure should set both `Message` and error information so the host gets a useful error type and message.

## Next lesson

[Host results and debugger](15-host-debugger.md)

## Going deeper (optional)

[Embedding guide: native functions](../Embedding-Guide/native-functions.md)
