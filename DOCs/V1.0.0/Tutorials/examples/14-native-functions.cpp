#include <valtcommand/valtcommand.hpp>
#include <cassert>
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
    auto answer = runtime.get_variable("answer");
    assert(answer.value == "5");
    std::cout << answer.value << "\n";
}
