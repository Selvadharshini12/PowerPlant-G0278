
/* =====================================
   G0278 - POWER PLANT
   HAZARD AND OVERHEATING CONTROLLER
===================================== */

(function (global) {
    "use strict";

    const PowerPlant = global.PowerPlant =
        global.PowerPlant || {};

    class HazardController {

        constructor() {

            this.activeHazard = null;
            this.hazardTimer = 0;
            this.cooldown = 0;

            this.messages = [
                "WARNING! GENERATOR OVERHEATING!",
                "WARNING! POWER GRID OVERLOAD!",
                "EMERGENCY! COOLING SYSTEM FAILURE!"
            ];

            this.generatorHeat = [0, 0, 0, 0];
            this.overheatedGenerators = [false, false, false, false];

            this.heatLimit = 100;
            this.coolingRate = 12;
            this.heatRate = 5;
        }

        triggerHazard() {

            if (this.activeHazard || this.cooldown > 0) {
                return null;
            }

            const randomIndex =
                Math.floor(Math.random() * this.messages.length);

            this.activeHazard = {
                message: this.messages[randomIndex],
                duration: 8
            };

            this.hazardTimer = 8;

            return this.activeHazard.message;
        }

        update(deltaTime) {

            if (this.cooldown > 0) {
                this.cooldown = Math.max(
                    0,
                    this.cooldown - deltaTime
                );
            }

            if (this.activeHazard) {

                this.hazardTimer -= deltaTime;

                if (this.hazardTimer <= 0) {
                    this.activeHazard = null;
                    this.hazardTimer = 0;
                    this.cooldown = 20;
                }
            }
        }

        // UPDATE GENERATOR TEMPERATURES
        updateGeneratorHeat(generators, deltaTime) {

            if (!generators) return;

            generators.forEach((generator, index) => {

                // OVERHEATED GENERATORS MUST COOL DOWN
                if (this.overheatedGenerators[index]) {

                    this.generatorHeat[index] -=
                        this.coolingRate * deltaTime;

                    this.generatorHeat[index] = Math.max(
                        0,
                        this.generatorHeat[index]
                    );

                    return;
                }

                // ACTIVE GENERATORS PRODUCE HEAT
                if (generator.active) {

                    this.generatorHeat[index] +=
                        this.heatRate * deltaTime;

                } else {

                    this.generatorHeat[index] -=
                        this.coolingRate * deltaTime;
                }

                this.generatorHeat[index] = Math.max(
                    0,
                    Math.min(
                        this.heatLimit,
                        this.generatorHeat[index]
                    )
                );

                // AUTOMATIC EMERGENCY SHUTDOWN
                if (this.generatorHeat[index] >= this.heatLimit) {

                    generator.active = false;

                    this.overheatedGenerators[index] = true;

                    this.activeHazard = {
                        message:
                            generator.name +
                            " OVERHEATED! EMERGENCY SHUTDOWN!",
                        duration: 10
                    };

                    this.hazardTimer = 10;
                }
            });
        }

        isGeneratorOverheated(index) {
            return this.overheatedGenerators[index] === true;
        }

        getGeneratorHeat(index) {
            return this.generatorHeat[index] || 0;
        }

        // RESTART AFTER COOLING
        restartGenerator(index, generators) {

            if (
                index < 0 ||
                index >= this.overheatedGenerators.length ||
                !this.overheatedGenerators[index]
            ) {
                return false;
            }

            if (this.generatorHeat[index] > 30) {
                return false;
            }

            this.overheatedGenerators[index] = false;

            if (generators && generators[index]) {
                generators[index].active = true;
            }

            return true;
        }

        isActive() {
            return this.activeHazard !== null;
        }

        getMessage() {

            if (!this.activeHazard) {
                return "GRID OPERATING NORMALLY";
            }

            return this.activeHazard.message;
        }

        reset() {

            this.activeHazard = null;
            this.hazardTimer = 0;
            this.cooldown = 0;

            this.generatorHeat = [0, 0, 0, 0];

            this.overheatedGenerators = [
                false,
                false,
                false,
                false
            ];
        }
    }

    PowerPlant.HazardController = HazardController;

})(window);
