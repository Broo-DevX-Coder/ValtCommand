#include <valtcommand/valtcommand.hpp>
#include <fstream>
#include <iostream>
#include <iterator>
#include <sstream>
#include <string>

int main(int argc, char** argv) {
    if (argc != 2) {
        std::cerr << "Usage: project_b <script.vlt>\n";
        return 2;
    }

    std::ifstream file(argv[1]);
    if (!file) {
        std::cerr << "Cannot open script: " << argv[1] << '\n';
        return 2;
    }
    const std::string source{std::istreambuf_iterator<char>(file), {}};

    vltc::Runtime::RunTime runtime;
    std::ostringstream script_output;
    auto* original_output = std::cout.rdbuf(script_output.rdbuf());
    const auto result = runtime.run(source);
    std::cout.rdbuf(original_output);
    if (!result) {
        std::cerr << "Script failed (" << result.error.type << "): "
                  << result.error.message << '\n';
        return 1;
    }

    const auto name = runtime.get_variable("name");
    const auto total = runtime.get_variable("total");
    const auto grade = runtime.get_variable("grade_text");
    const auto message = runtime.get_variable("message");
    if (!name || !total || !grade || !message) {
        const auto* failed = !name ? &name : !total ? &total : !grade ? &grade : &message;
        std::cerr << "Could not read script result: " << failed->error.type << ": "
                  << failed->error.message << '\n';
        return 1;
    }

    std::cout << script_output.str();
}
