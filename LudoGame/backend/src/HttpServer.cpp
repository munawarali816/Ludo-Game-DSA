#include "../include/HttpServer.h"
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>
#include <sstream>
#include <iostream>
#include <cstring>

HttpServer::HttpServer(GameEngine& engine, int port)
    : engine(engine), port(port), serverFd(-1) {}

HttpServer::~HttpServer() {
    stop();
}

void HttpServer::stop() {
    if (serverFd >= 0) { close(serverFd); serverFd = -1; }
}

std::string HttpServer::corsHeaders() {
    return "Access-Control-Allow-Origin: *\r\n"
           "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
           "Access-Control-Allow-Headers: Content-Type\r\n";
}

std::string HttpServer::respond(int code, const std::string& body) {
    std::string status = (code == 200) ? "200 OK" :
                         (code == 400) ? "400 Bad Request" :
                                         "500 Internal Server Error";
    std::ostringstream ss;
    ss << "HTTP/1.1 " << status << "\r\n"
       << corsHeaders()
       << "Content-Type: application/json\r\n"
       << "Content-Length: " << body.size() << "\r\n"
       << "\r\n"
       << body;
    return ss.str();
}

std::string HttpServer::parseField(const std::string& json, const std::string& key) {
    // Simple JSON field parser for flat objects
    std::string search = "\"" + key + "\"";
    size_t pos = json.find(search);
    if (pos == std::string::npos) return "";

    pos = json.find(':', pos);
    if (pos == std::string::npos) return "";
    pos++;

    // Skip whitespace
    while (pos < json.size() && (json[pos] == ' ' || json[pos] == '\t')) pos++;

    if (json[pos] == '"') {
        // String value
        pos++;
        size_t end = json.find('"', pos);
        return json.substr(pos, end - pos);
    } else {
        // Numeric value
        size_t end = pos;
        while (end < json.size() && json[end] != ',' && json[end] != '}') end++;
        return json.substr(pos, end - pos);
    }
}

std::string HttpServer::apiAddPlayer(const std::string& body) {
    std::string name  = parseField(body, "name");
    std::string color = parseField(body, "color");

    if (name.empty()) return respond(400, "{\"error\":\"name required\"}");

    PlayerColor pc = PlayerColor::RED;
    if      (color == "1") pc = PlayerColor::GREEN;
    else if (color == "2") pc = PlayerColor::BLUE;
    else if (color == "3") pc = PlayerColor::YELLOW;

    try {
        engine.addPlayer(name, pc);
        return respond(200, "{\"success\":true,\"state\":" + engine.getStateJSON() + "}");
    } catch (const std::exception& e) {
        return respond(400, std::string("{\"error\":\"") + e.what() + "\"}");
    }
}

std::string HttpServer::apiStartGame() {
    try {
        engine.startGame();
        return respond(200, "{\"success\":true,\"state\":" + engine.getStateJSON() + "}");
    } catch (const std::exception& e) {
        return respond(400, std::string("{\"error\":\"") + e.what() + "\"}");
    }
}

std::string HttpServer::apiRollDice(const std::string& body) {
    try {
        int roll = engine.rollDice();
        std::ostringstream ss;
        ss << "{\"roll\":" << roll
           << ",\"state\":" << engine.getStateJSON() << "}";
        return respond(200, ss.str());
    } catch (const std::exception& e) {
        return respond(400, std::string("{\"error\":\"") + e.what() + "\"}");
    }
}

std::string HttpServer::apiMovePiece(const std::string& body) {
    std::string pidStr  = parseField(body, "playerID");
    std::string pieceStr = parseField(body, "pieceID");

    if (pidStr.empty() || pieceStr.empty())
        return respond(400, "{\"error\":\"playerID and pieceID required\"}");

    try {
        bool ok = engine.movePiece(std::stoi(pidStr), std::stoi(pieceStr));
        std::ostringstream ss;
        ss << "{\"success\":" << (ok ? "true" : "false")
           << ",\"state\":" << engine.getStateJSON() << "}";
        return respond(200, ss.str());
    } catch (const std::exception& e) {
        return respond(400, std::string("{\"error\":\"") + e.what() + "\"}");
    }
}

std::string HttpServer::apiSkipTurn() {
    engine.skipTurn();
    return respond(200, "{\"success\":true,\"state\":" + engine.getStateJSON() + "}");
}

std::string HttpServer::apiGetState() {
    return respond(200, engine.getStateJSON());
}

std::string HttpServer::handleRequest(const std::string& method,
                                      const std::string& path,
                                      const std::string& body) {
    // OPTIONS preflight for CORS
    if (method == "OPTIONS") return respond(200, "{}");

    if (method == "GET"  && path == "/state")      return apiGetState();
    if (method == "POST" && path == "/add-player") return apiAddPlayer(body);
    if (method == "POST" && path == "/start")      return apiStartGame();
    if (method == "POST" && path == "/roll")       return apiRollDice(body);
    if (method == "POST" && path == "/move")       return apiMovePiece(body);
    if (method == "POST" && path == "/skip")       return apiSkipTurn();

    return respond(400, "{\"error\":\"Unknown endpoint\"}");
}

void HttpServer::handleClient(int clientFd) {
    char    buffer[4096] = {};
    ssize_t bytes        = recv(clientFd, buffer, sizeof(buffer) - 1, 0);
    if (bytes <= 0) { close(clientFd); return; }

    std::string req(buffer, bytes);

    // Parse method and path from first line
    std::istringstream iss(req);
    std::string method, path, version;
    iss >> method >> path >> version;

    // Extract body (after double CRLF)
    std::string body;
    size_t bodyStart = req.find("\r\n\r\n");
    if (bodyStart != std::string::npos) body = req.substr(bodyStart + 4);

    std::string response = handleRequest(method, path, body);
    send(clientFd, response.c_str(), response.size(), 0);
    close(clientFd);
}

void HttpServer::start() {
    serverFd = socket(AF_INET, SOCK_STREAM, 0);
    if (serverFd < 0) { std::cerr << "Socket error\n"; return; }

    int opt = 1;
    setsockopt(serverFd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

    sockaddr_in addr{};
    addr.sin_family      = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port        = htons(port);

    if (bind(serverFd, (sockaddr*)&addr, sizeof(addr)) < 0) {
        std::cerr << "Bind error on port " << port << "\n";
        return;
    }

    listen(serverFd, 10);
    std::cout << "Ludo backend running on http://localhost:" << port << "\n";
    std::cout << "Open frontend/index.html in your browser\n";

    while (true) {
        int clientFd = accept(serverFd, nullptr, nullptr);
        if (clientFd < 0) break;
        handleClient(clientFd);
    }
}
