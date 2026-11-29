# Read results and control the debugger

Skip this if you already know C++ basics and runtime.run.

## Goal

Check results, read a variable, and install a safe debugger stop handler.

## Prerequisites

C++ basics and runtime.run. You need ValtCommand 1.0.0 installed and available as `valtc` for script lessons. For the C++ lessons, you also need the installed CMake package and a C++20 compiler.

## How it works

`RunTime::run` returns a `RunResult`; test it before reading script state. `get_variable("answer")` returns the value as text and its type. To debug, create `RunTime(true)`, obtain `GetDebugger()`, then set callbacks. A custom stop slot can call `continue_exec()` so a test or host can proceed without an interactive prompt. Debugger text can be redirected with `set_debugger_ostream`; ordinary `println` output still uses `std::cout`. This example’s C++ source is tested by CTest.

## Runnable example

**Runnable example:** This complete C++ program is also saved as [`examples/15-host-debugger.cpp`](examples/15-host-debugger.cpp).

```cpp
#include <valtcommand/valtcommand.hpp>
#include <cassert>
#include <iostream>
#include <sstream>
int main() {
    vltc::Runtime::RunTime runtime(true);
    auto* debugger = runtime.GetDebugger();
    std::ostringstream events;
    runtime.set_debugger_ostream(events);
    debugger->set_emit_event_slot([](vltc::DevTools::event event, std::ostream& out) { out << event.get_str(); });
    debugger->set_stop_slot([](vltc::DevTools::Debugger& d, vltc::Scopes::Scope*) { d.continue_exec(); });
    debugger->add_break_points({1});
    auto result = runtime.run("SET answer<int> = 42");
    if (!result) return 1;
    auto answer = runtime.get_variable("answer");
    assert(answer.value == "42");
    assert(!events.str().empty());
    std::cout << "answer=" << answer.value << "; debugger events captured\n";
}
```

**Run it:** Build and run the `15-host-debugger` CTest target.

## Common mistakes

- The default debugger `exit` command ends the entire host process. Install a custom stop handler for an embedded app.
- Debugger output redirection does not redirect ordinary standard-library printing.

## Next lesson

[Project A](projects/project-a.md)

## Going deeper (optional)

[Full reference: Embedding-Guide/reading-results.md](../Embedding-Guide/reading-results.md)
