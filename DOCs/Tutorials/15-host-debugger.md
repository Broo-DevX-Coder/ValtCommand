# C++ embedding: host results and debugger

Skip this if you already know how to inspect a library result and capture a stream in C++.

## Goal

Use `RunResult`, capture debugger events, and inspect variables while stopped.

## Prerequisites

Lesson 13, or familiarity with the runtime API and C++ streams.

## How it works

`RunTime(true)` constructs the runtime with debug mode enabled. `RunTime()` leaves debug mode off. `GetDebugger()` provides the debugger controller. A custom stop slot replaces the interactive console handler; calling `continue_exec()` lets the host proceed. Do not use the default `e` command in an embedded app: it calls `std::exit(0)` and terminates the entire host process.

There are three useful ways for a host to observe results:

1. **Returned result:** `get_variable("answer")` returns a `RunResult`; its `.value` and `.type` fields carry the global’s text and ValtCommand type. Check `.ok` (or the explicit bool conversion) before reading them. The `run()` result reports success or error; for a named global, `get_variable` returns a `RunResult` populated with the value and type.
2. **Custom output stream:** `set_debugger_ostream(std::ostream&)` redirects debugger events when the runtime is in debug mode. Install an emit-event callback to write each event to that stream. It does not capture script `print` or `println`; STDIO writes to `std::cout`.
3. **Scope at a stop:** the stop callback receives the active `Scope*`; `scope->get_variables_table()` gives visible entries. Read `row.var_ptr->value` while the callback runs. Do not keep the scope or entry pointers afterward. The runnable example includes the short form `for (const auto& row : scope->get_variables_table()) { /* find answer */ }` alongside the result lookup and stream setter.

The example stops on line 2, after line 1 creates `answer`, reads it from the active scope, then continues. It also captures the event stream and checks the top-level variable afterward. Checks use explicit `if` statements, so they still run in Release builds where `NDEBUG` disables `assert`.

## Runnable example

See the complete tested program in [`examples/15-host-debugger.cpp`](examples/15-host-debugger.cpp).

```cpp
#include <valtcommand/valtcommand.hpp>
#include <iostream>
#include <sstream>
int main() {
    vltc::Runtime::RunTime runtime(true);
    auto* debugger = runtime.GetDebugger();
    std::ostringstream events;
    std::string observed;
    runtime.set_debugger_ostream(events);
    debugger->set_emit_event_slot([](vltc::DevTools::event e, std::ostream& out) { out << e.get_str(); });
    debugger->set_stop_slot([&](vltc::DevTools::Debugger& d, vltc::Scopes::Scope* scope) {
        for (const auto& row : scope->get_variables_table())
            if (row.name == "answer") observed = std::to_string(std::get<int64_t>(row.var_ptr->value));
        d.continue_exec();
    });
    debugger->add_break_points({2});
    std::ostringstream script_output;
    auto* old_output = std::cout.rdbuf(script_output.rdbuf());
    auto result = runtime.run("SET answer<int> = 42\nCALL println value<int>:GET answer END");
    std::cout.rdbuf(old_output);
    if (!result || script_output.str() != "42\n" || observed != "42" || events.str().empty()) return 1;
    auto answer = runtime.get_variable("answer");
    if (!answer || answer.value != "42") return 2;
    std::cout << script_output.str() << "scope=" << observed << "; global=" << answer.value << "; events captured\n";
}
```

**Expected output — Standard output:**
```text
42
scope=42; global=42; events captured
```

**What each line does**

- `RunTime(true)` enables debugging; line 2 is registered as a breakpoint.
- The emit callback writes debugger events to `events`, not script output.
- The stop callback reads `answer` from the live scope and continues execution.
- Explicit checks verify the captured value, event text, and global lookup.

**Build and run:** Run `ctest --test-dir build/tutorials-cpp --output-on-failure`; `15-host-debugger` runs this program.

## Common mistakes

- `RunResult.value` is not the way to read an ordinary global assignment; call `get_variable`.
- The debugger stream does not redirect STDIO output.
- The default debugger exit command kills the whole process; install a custom stop slot for a host application.

## Next lesson

[Project B](projects/project-b.md)

## Going deeper (optional)

[Embedding guide: reading results](../Embedding-Guide/reading-results.md)
