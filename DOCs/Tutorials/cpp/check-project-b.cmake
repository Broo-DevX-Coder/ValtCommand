execute_process(
  COMMAND "${HOST}" "${SCRIPT}"
  INPUT_FILE "${INPUT}"
  RESULT_VARIABLE status
  OUTPUT_VARIABLE output
  ERROR_VARIABLE error)
if(NOT status EQUAL 0)
  message(FATAL_ERROR "project_b failed (${status}): ${error}")
endif()
if(NOT output STREQUAL "Your name: Sara: total 160, grade A\n")
  message(FATAL_ERROR "Unexpected project_b output: [${output}]")
endif()
if(NOT error STREQUAL "")
  message(FATAL_ERROR "Unexpected project_b stderr: [${error}]")
endif()
