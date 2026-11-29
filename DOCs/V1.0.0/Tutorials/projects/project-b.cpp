#include <valtcommand/valtcommand.hpp>
#include <cassert>
#include <iostream>
int main() {
    vltc::Runtime::RunTime runtime;
    auto result = runtime.run("SET first<int> = 12\nSET second<int> = 8\nSET total<int> = GET first + GET second");
    if (!result) return 1;
    auto total = runtime.get_variable("total");
    assert(total.value == "20");
    std::cout << "Combined score: " << total.value << "\n";
}
