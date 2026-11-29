#include <valtcommand/valtcommand.hpp>
#include <cassert>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    auto result = runtime.run("SET answer<int> = 2 + 3");
    if (!result) return 1;
    auto answer = runtime.get_variable("answer");
    assert(answer.value == "5");
    std::cout << answer.value << "\n";
}
