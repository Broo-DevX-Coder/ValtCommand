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
