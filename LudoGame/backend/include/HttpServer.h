#pragma once
#include "GameEngine.h"
#include <string>
#include <functional>
#include <map>

// =============================================
// Simple HTTP Server
// Serves REST endpoints to frontend
// Maps HTTP requests -> GameEngine calls
// =============================================
class HttpServer {
private:
    GameEngine& engine;
    int         port;
    int         serverFd;

    // Route handlers
    std::string handleRequest(const std::string& method,
                              const std::string& path,
                              const std::string& body);

    // API endpoint handlers
    std::string apiAddPlayer(const std::string& body);
    std::string apiStartGame();
    std::string apiRollDice(const std::string& body);
    std::string apiMovePiece(const std::string& body);
    std::string apiSkipTurn();
    std::string apiGetState();

    // HTTP helpers
    std::string parseField(const std::string& json, const std::string& key);
    std::string respond(int code, const std::string& body);
    std::string corsHeaders();

    void handleClient(int clientFd);

public:
    HttpServer(GameEngine& engine, int port = 8080);
    ~HttpServer();

    void start();   // Blocking loop
    void stop();
};
