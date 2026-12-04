
/* =====================================
   G0278 - POWER PLANT
   GRID STABILITY CONTROLLER
===================================== */

(function (global) {
    "use strict";

    const PowerPlant = global.PowerPlant =
        global.PowerPlant || {};

    class HUDController {

        constructor() {
            this.totalPower = 0;
            this.cityDemand = 60;
            this.stability = 50;
            this.time = 120;
        }

        updatePower(power) {
            this.totalPower = power;
        }

        updateTimer(deltaTime) {
            this.time -= deltaTime;

            if (this.time < 0) {
                this.time = 0;
            }
        }

        updateDemand(demand) {
            this.cityDemand = demand;
        }

        resetHUD(demand, time) {
            this.totalPower = 0;
            this.cityDemand = demand;
            this.stability = 50;
            this.time = time;
        }

        updateStability(deltaTime) {
            if (this.totalPower === this.cityDemand) {
                this.stability += 8 * deltaTime;
            } else {
                this.stability -= 12 * deltaTime;
            }

            this.stability = Math.max(
                0,
                Math.min(100, this.stability)
            );
        }

        getStatus() {
            const difference = Math.abs(
                this.totalPower - this.cityDemand
            );

            if (difference === 0) {
                return "GRID BALANCED";
            }

            if (this.totalPower < this.cityDemand) {
                return "LOW POWER WARNING";
            }

            return "POWER OVERLOAD";
        }

    }

    PowerPlant.HUDController = HUDController;

})(window);
