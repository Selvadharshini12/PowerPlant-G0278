
/* =====================================
   G0278 - POWER PLANT
   MAIN APPLICATION CONTROLLER
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    console.log("Power Plant Application Loading...");

    const canvas = document.getElementById("gameCanvas");

    if (!canvas) {
        console.error("Canvas not found!");
        return;
    }

    if (!window.PowerPlant || !PowerPlant.GameEngine) {
        console.error("Game Engine not found!");
        return;
    }

    // Create the game engine
    window.powerPlantEngine =
        new PowerPlant.GameEngine(canvas);

    // Initialize menu buttons
    if (PowerPlant.initializeMenu) {
        PowerPlant.initializeMenu();
    } else {
        console.error("Menu Controller not found!");
    }

    // Home button
    const homeBtn = document.getElementById("homeBtn");

    if (homeBtn) {
        homeBtn.addEventListener("click", function () {
            window.powerPlantEngine.stop();

            document.querySelectorAll(".screen").forEach(function (screen) {
                screen.classList.add("hidden");
            });

            document.getElementById("menuScreen")
                .classList.remove("hidden");
        });
    }

    // Restart button
    const restartBtn = document.getElementById("restartBtn");

    if (restartBtn) {
        restartBtn.addEventListener("click", function () {
            window.powerPlantEngine.stop();
            window.powerPlantEngine.start();
        });
    }

    console.log("Power Plant Application Ready!");

});
