#include <valtcommand/valtcommand.hpp>
#include <cstdint>
#include <iostream>
#include <string>
#include <variant>

int main() {
    vltc::Runtime::RunTime runtime;
    using Argument = vltc::Runtime::ExternalFunctionArgument;
    using Result = vltc::ReturnResult<vltc::Value>;

    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = true;
        out.value = int64_t{7};
        return out;
    }, "native_int", "int", {});
    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = true;
        out.value = 2.5L;
        return out;
    }, "native_float", "float", {});
    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = true;
        out.value = std::string{"hello"};
        return out;
    }, "native_str", "str", {});
    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = true;
        out.value = true;
        return out;
    }, "native_bool", "bool", {});
    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = true;
        out.value = std::monostate{};
        return out;
    }, "native_void", "void", {});

    Argument any_value{"str", false, true, true, std::string{}};
    runtime.add_external_function([](vltc::ExternalFunInType in) {
        Result out;
        out.success = true;
        out.value = std::get<std::string>(in.arguments.at("value"));
        return out;
    }, "echo", "str", {{"value", any_value}});

    runtime.add_external_function([](vltc::ExternalFunInType in) {
        Result out;
        out.success = true;
        out.value = static_cast<int64_t>(in.arguments.size());
        return out;
    }, "collect", "int", {}, true);

    Argument x{"int", false, true, false, int64_t{0}};
    runtime.add_external_function([](vltc::ExternalFunInType) {
        Result out;
        out.success = false;
        out.Message = "x must not be negative";
        out.error_info.type = "ValueError";
        return out;
    }, "fail_on_call", "int", {{"x", x}});

    const auto run = runtime.run(
        "SET i<int> = CALL native_int END\n"
        "SET f<float> = CALL native_float END\n"
        "SET s<str> = CALL native_str END\n"
        "SET b<bool> = CALL native_bool END\n"
        "CALL native_void END\n"
        "SET echoed<str> = CALL echo value<str>:\"ok\" END\n"
        "SET count<int> = CALL collect alpha<int>:1 beta<str>:\"two\" END");
    if (!run) {
        std::cerr << run.error.type << ": " << run.error.message << '\n';
        return 1;
    }
    const auto i = runtime.get_variable("i");
    const auto f = runtime.get_variable("f");
    const auto s = runtime.get_variable("s");
    const auto b = runtime.get_variable("b");
    const auto echoed = runtime.get_variable("echoed");
    const auto count = runtime.get_variable("count");
    if (!i || i.type != "int" || i.value != "7" ||
        !f || f.type != "float" || f.value != "2.5" ||
        !s || s.type != "str" || s.value != "hello" ||
        !b || b.type != "bool" || b.value != "true" ||
        !echoed || echoed.value != "ok" || !count || count.value != "2") {
        std::cerr << "Native callback value check failed\n";
        return 2;
    }

    const auto bad = runtime.run("CALL fail_on_call x<int>:-1 END");
    if (bad || bad.error.type != "ValueError" || bad.error.message != "x must not be negative") {
        std::cerr << "Native callback failure check failed: " << bad.error.type
                  << ": " << bad.error.message << '\n';
        return 3;
    }

    std::cout << "int=7, float=2.5, str=hello, bool=true, void=ok\n"
              << "any argument=ok, extra named arguments=2\n"
              << bad.error.type << ": " << bad.error.message << '\n';
}
