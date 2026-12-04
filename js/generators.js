
/* =====================================
   G0278 - POWER PLANT
   GENERATOR CONTROLLER
===================================== */

(function (global) {
    "use strict";

    const PowerPlant = global.PowerPlant =
        global.PowerPlant || {};

    class GeneratorController {

        constructor() {
            this.generators = [
                { name: "GENERATOR 1", power: 20, active: true },
                { name: "GENERATOR 2", power: 30, active: false },
                { name: "GENERATOR 3", power: 40, active: false },
                { name: "GENERATOR 4", power: 50, active: false }
            ];
        }

        toggleGenerator(index) {
            if (index < 0 || index >= this.generators.length) {
                return;
            }

            this.generators[index].active =
                !this.generators[index].active;

            return this.getTotalPower();
        }

        getTotalPower() {
            return this.generators.reduce(function (total, generator) {
                return total + (generator.active ? generator.power : 0);
            }, 0);
        }

        getGenerators() {
            return this.generators;
        }
    }

    PowerPlant.GeneratorController = GeneratorController;

})(window);
