# Expose a C++ function to a script

Skip this if you already know C++ callbacks and typed ValtCommand calls.

## Goal

Register one host callback and call it from ValtCommand.

## Prerequisites

C++ callbacks and typed valtcommand calls. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

A native function is registered with `add_external_function(callback, script_name, return_type, arguments)`. Describe each argument with `ExternalFunctionArgument`, including its language type and whether it is required. The callback receives a name-to-Value map; return a successful `ReturnResult<Value>`. This sample registers `increment(x<int>)` and calls it from script with `CALL increment x<int>:4 END`. Keep the callback’s returned C++ variant type aligned with its declared ValtCommand return type.

## Runnable example

**Runnable example:** This complete C++ program is also saved as [`examples/14-native-functions.cpp`](examples/14-native-functions.cpp).

```cpp
#include <valtcommand/valtcommand.hpp>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    vltc::Runtime::ExternalFunctionArgument x{"int", false, true, false, int64_t{0}};
    runtime.add_external_function([](vltc::ExternalFunInType in) {
        vltc::ReturnResult<vltc::Value> out;
        out.success = true;
        out.value = std::get<int64_t>(in.arguments.at("x")) + int64_t{1};
        return out;
    }, "increment", "int", {{"x", x}});
    auto result = runtime.run("SET answer<int> = CALL increment x<int>:4 END");
    if (!result) return 1;
    std::cout << runtime.get_variable("answer").value << "\n";
}
```

**Run it:** Build and run the `14-native-functions` CTest target from the tutorial project.

## Common mistakes

- The argument name in the script must match the name registered by the host.
- A declared `any` parameter does not make ValtCommand arithmetic generic.

## Next lesson

[15 Host Debugger](15-host-debugger.md)

## Going deeper (optional)

[Full reference: Embedding-Guide/native-functions.md](../Embedding-Guide/native-functions.md)
