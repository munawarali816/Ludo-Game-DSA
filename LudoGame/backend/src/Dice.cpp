#include "../include/Dice.h"

Dice::Dice(RollStrategy* strategy)
    : strategy(strategy ? strategy : new FairDice()),
      lastRoll(1),
      rollCount(0) {
    srand((unsigned)time(nullptr));
}

Dice::~Dice() {
    delete strategy;
}

int Dice::roll() {
    lastRoll = strategy->roll();
    rollCount++;
    return lastRoll;
}
