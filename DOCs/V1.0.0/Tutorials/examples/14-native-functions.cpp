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
