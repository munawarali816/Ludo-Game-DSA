cmake_minimum_required(VERSION 3.16)
project(LudoGame CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Compiler warnings
if(MSVC)
    add_compile_options(/W4)
else()
    add_compile_options(-Wall -Wextra -O2)
endif()

# Backend executable
set(SOURCES
    main.cpp
    src/Piece.cpp
    src/Player.cpp
    src/Dice.cpp
    src/Board.cpp
    src/GameState.cpp
    src/GameEngine.cpp
    src/HttpServer.cpp
)

add_executable(LudoServer ${SOURCES})

target_include_directories(LudoServer PRIVATE include)

# Link socket libs on Windows
if(WIN32)
    target_link_libraries(LudoServer ws2_32)
endif()

message(STATUS "Build type: ${CMAKE_BUILD_TYPE}")
message(STATUS "To build: cmake -B build && cmake --build build")
message(STATUS "To run:   ./build/LudoServer 8080")
