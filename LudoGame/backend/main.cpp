#include "include/GameEngine.h"
#include "include/HttpServer.h"
#include <iostream>

int main(int argc, char* argv[]) {
    int port = 8080;
    if (argc > 1) port = std::stoi(argv[1]);

    std::cout << "========================================\n";
    std::cout << "         LUDO GAME BACKEND              \n";
    std::cout << "========================================\n";

    GameEngine engine;
    HttpServer server(engine, port);
    server.start();

    return 0;
}
