#pragma once
#include <cstdlib>
#include <ctime>

// =============================================
// Strategy Pattern for Dice Rolling
// Allows swapping between fair/weighted/test dice
// =============================================

class RollStrategy {
public:
    virtual ~RollStrategy() = default;
    virtual int roll() = 0;
};

// Fair dice - uniform 1-6
class FairDice : public RollStrategy {
public:
    int roll() override { return (rand() % 6) + 1; }
};

// Test dice - always returns preset value (for testing)
class TestDice : public RollStrategy {
private:
    int fixedValue;
public:
    TestDice(int val) : fixedValue(val) {}
    int roll() override { return fixedValue; }
};

// Weighted dice - biased toward higher values
class WeightedDice : public RollStrategy {
public:
    int roll() override {
        int r = rand() % 10;
        if (r < 2) return 6;
        if (r < 4) return 5;
        if (r < 6) return 4;
        if (r < 7) return 3;
        if (r < 9) return 2;
        return 1;
    }
};

// Dice class uses Strategy pattern
class Dice {
private:
    RollStrategy* strategy;
    int           lastRoll;
    int           rollCount;

public:
    Dice(RollStrategy* strategy = nullptr);
    ~Dice();

    void setStrategy(RollStrategy* s) { delete strategy; strategy = s; }
    int  roll();

    int  getLastRoll()  const { return lastRoll;  }
    int  getRollCount() const { return rollCount; }
    bool isBonus()      const { return lastRoll == 6; }
};
