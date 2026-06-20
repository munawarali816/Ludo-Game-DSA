#pragma once
#include <vector>
#include <string>

// =============================================
// Observer Pattern
// Used for: GameState -> Frontend notifications
//           Player state changes -> UI updates
// =============================================

class Observer {
public:
    virtual ~Observer() = default;
    virtual void onUpdate(const std::string& event, const std::string& data) = 0;
};

class Observable {
private:
    std::vector<Observer*> observers;
    std::string            lastEvent;
    std::string            lastData;

public:
    virtual ~Observable() = default;

    void addObserver(Observer* obs)    { observers.push_back(obs);       }
    void removeObserver(Observer* obs) {
        observers.erase(
            std::remove(observers.begin(), observers.end(), obs),
            observers.end()
        );
    }

    void notify(const std::string& event = "", const std::string& data = "") {
        lastEvent = event;
        lastData  = data;
        for (auto* obs : observers) {
            obs->onUpdate(event, data);
        }
    }
};
