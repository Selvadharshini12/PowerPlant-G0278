
/* =====================================
   G0278 - POWER PLANT
   HAZARD CONTROLLER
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

        }

        // START A RANDOM HAZARD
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

        // UPDATE HAZARD TIMER
        update(deltaTime) {

            if (this.cooldown > 0) {
                this.cooldown -= deltaTime;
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

        // CHECK ACTIVE HAZARD
        isActive() {

            return this.activeHazard !== null;

        }

        // GET WARNING MESSAGE
        getMessage() {

            if (!this.activeHazard) {
                return "GRID OPERATING NORMALLY";
            }

            return this.activeHazard.message;

        }

        // RESET HAZARDS
        reset() {

            this.activeHazard = null;
            this.hazardTimer = 0;
            this.cooldown = 0;

        }

    }

    PowerPlant.HazardController = HazardController;

})(window);
