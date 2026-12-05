
/* =====================================
   G0278 - POWER PLANT
   HAZARD AND OVERHEATING CONTROLLER
   IMPROVED EMERGENCY ALERT SYSTEM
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

            this.overheatedGenerators = [
                false, false, false, false
            ];

            this.heatLimit = 100;
            this.coolingRate = 12;
            this.heatRate = 5;
        }

        // DISPLAY A NEW HAZARD ALERT
        showAlert(message, duration) {

            if (this.activeHazard) {
                return false;
            }

            this.activeHazard = {
                message: message,
                duration: duration
            };

            this.hazardTimer = duration;

            return true;
        }

        // TRIGGER RANDOM HAZARD
        triggerHazard() {

            if (this.activeHazard || this.cooldown > 0) {
                return null;
            }

            const randomIndex =
                Math.floor(Math.random() * this.messages.length);

            const message = this.messages[randomIndex];

            this.showAlert(message, 8);

            return message;
        }

        // UPDATE HAZARD TIMER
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

                // OVERHEATED GENERATORS COOL DOWN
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

                    // INACTIVE GENERATORS COOL DOWN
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
                if (
                    this.generatorHeat[index] >= this.heatLimit &&
                    !this.overheatedGenerators[index]
                ) {

                    generator.active = false;

                    this.overheatedGenerators[index] = true;

                    // SHOW ALERT WITHOUT REPLACING ANOTHER ALERT
                    this.showAlert(
                        generator.name +
                        " OVERHEATED! EMERGENCY SHUTDOWN!",
                        10
                    );
                }
            });
        }

        // CHECK OVERHEATING STATUS
        isGeneratorOverheated(index) {

            return this.overheatedGenerators[index] === true;
        }

        // GET GENERATOR TEMPERATURE
        getGeneratorHeat(index) {

            return this.generatorHeat[index] || 0;
        }

        // RESTART GENERATOR AFTER COOLING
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

        // CHECK ACTIVE HAZARD
        isActive() {

            return this.activeHazard !== null;
        }

        // GET CURRENT WARNING MESSAGE
        getMessage() {

            if (!this.activeHazard) {

                return "GRID OPERATING NORMALLY";
            }

            return this.activeHazard.message;
        }

        // GET REMAINING WARNING TIME
        getRemainingTime() {

            return Math.max(
                0,
                Math.ceil(this.hazardTimer)
            );
        }

        // GET COOLDOWN STATUS
        isOnCooldown() {

            return this.cooldown > 0;
        }

        // RESET ALL HAZARDS
        reset() {

            this.activeHazard = null;
            this.hazardTimer = 0;
            this.cooldown = 0;

            this.generatorHeat = [
                0, 0, 0, 0
            ];

            this.overheatedGenerators = [
                false, false, false, false
            ];
        }
    }

    PowerPlant.HazardController = HazardController;

})(window);
