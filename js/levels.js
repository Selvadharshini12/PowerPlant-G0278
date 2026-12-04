
/* =====================================
   G0278 - POWER PLANT
   LEVEL CONFIGURATION
===================================== */

(function (global) {
    "use strict";

    const PowerPlant = global.PowerPlant =
        global.PowerPlant || {};

    PowerPlant.levels = [
        {
            id: 1,
            name: "LEVEL 1",
            cityDemand: 60,
            targetStability: 100,
            timeLimit: 120,
            description: "Balance power generation with city demand."
        },
        {
            id: 2,
            name: "LEVEL 2",
            cityDemand: 100,
            targetStability: 100,
            timeLimit: 150,
            description: "Manage higher demand and grid hazards."
        }
    ];

})(window);
