
/* =====================================
   G0278 - POWER PLANT
   MENU CONTROLLER
===================================== */

(function (global) {
    "use strict";

    const PowerPlant = global.PowerPlant =
        global.PowerPlant || {};

    function showScreen(screenId) {
        const screens = document.querySelectorAll(".screen");

        screens.forEach(function (screen) {
            screen.classList.add("hidden");
        });

        const selectedScreen = document.getElementById(screenId);

        if (selectedScreen) {
            selectedScreen.classList.remove("hidden");
        }
    }

    function initializeMenu() {

        const startBtn = document.getElementById("startBtn");
        const howToBtn = document.getElementById("howToBtn");
        const backBtn = document.getElementById("backBtn");

        // START GAME
        if (startBtn) {
            startBtn.addEventListener("click", function () {

                showScreen("gameScreen");

                if (global.powerPlantEngine) {
                    global.powerPlantEngine.start();
                }

                console.log("Game Started!");
            });
        }

        // HOW TO PLAY
        if (howToBtn) {
            howToBtn.addEventListener("click", function () {
                showScreen("instructionsScreen");
            });
        }

        // BACK TO MENU
        if (backBtn) {
            backBtn.addEventListener("click", function () {
                showScreen("menuScreen");
            });
        }

        console.log("Menu Controller Initialized!");
    }

    PowerPlant.initializeMenu = initializeMenu;

})(window);
