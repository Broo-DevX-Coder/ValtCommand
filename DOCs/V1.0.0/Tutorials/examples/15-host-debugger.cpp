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
