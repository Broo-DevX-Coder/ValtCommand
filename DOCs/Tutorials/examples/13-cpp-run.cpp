#include <valtcommand/valtcommand.hpp>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    auto result = runtime.run("SET answer<int> = 2 + 3");
    if (!result) return 1;
    auto answer = runtime.get_variable("answer");
    if (!answer || answer.value != "5" || answer.type != "int") return 2;
    std::cout << "answer=" << answer.value << '\n';
    auto bad = runtime.run("SET i<int> = \"55\"");
    if (bad || bad.error.type != "TypeError" || bad.error.message != "expected 'int', got 'str'") return 3;
    std::cout << bad.error.type << ": " << bad.error.message << '\n';
}
