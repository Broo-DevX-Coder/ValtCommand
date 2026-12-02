cmake_minimum_required(VERSION 3.20)
project(ValtCommandTutorials LANGUAGES CXX)
include(CTest)
find_package(ValtCommand CONFIG REQUIRED)
foreach(example 13-cpp-run 14-native-functions 15-host-debugger)
  string(REPLACE "-" "_" target "${example}")
  add_executable(${target} ../examples/${example}.cpp)
  target_compile_features(${target} PRIVATE cxx_std_20)
  target_link_libraries(${target} PRIVATE ValtCommand::valtcommand)
  add_test(NAME ${example} COMMAND ${target})
endforeach()
add_executable(project_b ../projects/project-b.cpp)
target_compile_features(project_b PRIVATE cxx_std_20)
target_link_libraries(project_b PRIVATE ValtCommand::valtcommand)
add_test(NAME project-b
  COMMAND ${CMAKE_COMMAND}
    -DHOST=$<TARGET_FILE:project_b>
    -DSCRIPT=${CMAKE_CURRENT_SOURCE_DIR}/../examples/project-a.vlt
    -DINPUT=${CMAKE_CURRENT_SOURCE_DIR}/project-b-input.txt
    -P ${CMAKE_CURRENT_SOURCE_DIR}/check-project-b.cmake)
