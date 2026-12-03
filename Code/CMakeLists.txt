# Set Local Vars of versions
set(LibVersion 1.0.0)
set(LibSOVersion 1)

# Base settings for the project
cmake_minimum_required(VERSION 3.20)
project(ValtCommand LANGUAGES CXX VERSION ${LibVersion})

# C++ Standard settings
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Set output directories for binaries
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin)
set(CMAKE_LIBRARY_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin)
set(CMAKE_ARCHIVE_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/lib)

# Set RPATH
if(APPLE)
    set(CMAKE_BUILD_RPATH "@loader_path;@loader_path/../lib")
    set(CMAKE_INSTALL_RPATH "@loader_path;@loader_path/../lib")
elseif(UNIX) 
    set(CMAKE_BUILD_RPATH "$ORIGIN;$ORIGIN/../lib")
    set(CMAKE_INSTALL_RPATH "$ORIGIN;$ORIGIN/../lib")
endif()

# Initialize UTF-8 flag on MSVC
if(MSVC)
    add_compile_options(/utf-8)
endif()

# Enable compile commands for IDEs
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

# ASan and UBSan in Debug mode
if(CMAKE_BUILD_TYPE STREQUAL "Debug" AND NOT MSVC)
    add_compile_options(-fsanitize=address,undefined -fno-omit-frame-pointer)
    add_link_options(-fsanitize=address,undefined)
endif()

# Add Directories for files
add_subdirectory(src)
add_subdirectory(app)

# ====================================================
# CPack settings
# ====================================================

# --- Package information ---
set(CPACK_PACKAGE_NAME "ValtCommand")
set(CPACK_PACKAGE_VERSION ${LibVersion})
set(CPACK_PACKAGE_VENDOR "Broo-DevX-Coder")
set(CPACK_PACKAGE_CONTACT "broodevx@gmail.com")
set(CPACK_PACKAGE_DESCRIPTION_SUMMARY "ValtCommand embedded scripting language")
set(CPACK_RESOURCE_FILE_LICENSE "${CMAKE_CURRENT_SOURCE_DIR}/../LICENCE")

# File name for ZIP, TGZ, NSIS and DragNDrop: name-version-system-architecture
# (DEB and RPM keep their own standard names, which already contain the architecture)
set(CPACK_PACKAGE_FILE_NAME
    "${CPACK_PACKAGE_NAME}-${CPACK_PACKAGE_VERSION}-${CMAKE_SYSTEM_NAME}-${CMAKE_SYSTEM_PROCESSOR}")

if(WIN32)
    set(CPACK_GENERATOR "ZIP;NSIS")
elseif(APPLE)
    set(CPACK_GENERATOR "TGZ;DragNDrop")
else()
    set(CPACK_GENERATOR "TGZ;DEB;RPM")
endif()

# --- RPM ---
set(CPACK_RPM_PACKAGE_LICENSE "MIT")
set(CPACK_RPM_FILE_NAME RPM-DEFAULT)

# --- Windows installer (NSIS) ---
set(CPACK_NSIS_DISPLAY_NAME "ValtCommand")
set(CPACK_NSIS_MODIFY_PATH ON)

# --- macOS disk image ---
set(CPACK_DMG_FORMAT "UDZO")

# --- Debian settings ---
set(CPACK_DEBIAN_PACKAGE_MAINTAINER "Broo-DevX <broodevx@gmail.com>")
set(CPACK_DEBIAN_PACKAGE_SHLIBDEPS ON)
set(CPACK_DEBIAN_FILE_NAME DEB-DEFAULT)

include(CPack)