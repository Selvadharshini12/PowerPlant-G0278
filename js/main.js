
/* =====================================
   G0278 - POWER PLANT
   MAIN APPLICATION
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

    const engine = window.powerPlantEngine =
        new PowerPlant.GameEngine(canvas);


    // INITIALIZE MENU
    if (PowerPlant.initializeMenu) {
        PowerPlant.initializeMenu();
    }


    // HIDE ALL SCREENS AND OVERLAYS
    function hideAllScreens() {

        document.querySelectorAll(".screen").forEach(function (screen) {
            screen.classList.add("hidden");
        });

        document.getElementById("levelUnlockScreen")
            .classList.add("hidden");

        document.getElementById("gameCompleteScreen")
            .classList.add("hidden");
    }


    // START LEVEL 1 FROM FRESH STATE
    function startNewGame() {

        engine.stop();

        engine.currentLevel = 1;
        engine.currentStage = 1;
        engine.level2Unlocked = false;

        engine.generatorController.resetGenerators();

        engine.generatorController.getGenerators()[0].active = true;

        engine.hud.resetHUD(60, 120);

        engine.hud.updatePower(
            engine.generatorController.getTotalPower()
        );

        document.getElementById("levelLabel").textContent = "LEVEL 1";

        document.getElementById("gameMessage").textContent =
            "LEVEL 1 STARTED! CITY DEMAND: 60 MW";

        hideAllScreens();

        document.getElementById("gameScreen")
            .classList.remove("hidden");

        engine.start();
    }


    // HOME BUTTON
    const homeBtn = document.getElementById("homeBtn");

    if (homeBtn) {

        homeBtn.addEventListener("click", function () {

            engine.stop();

            hideAllScreens();

            document.getElementById("menuScreen")
                .classList.remove("hidden");

        });
    }


    // RESTART BUTTON
    const restartBtn = document.getElementById("restartBtn");

    if (restartBtn) {

        restartBtn.addEventListener("click", function () {

            startNewGame();

        });
    }


    // CONTINUE TO LEVEL 2
    const continueBtn =
        document.getElementById("continueLevel2Btn");

    if (continueBtn) {

        continueBtn.addEventListener("click", function () {

            engine.startLevel2();

        });
    }


    // PLAY AGAIN BUTTON
    const playAgainBtn =
        document.getElementById("playAgainBtn");

    if (playAgainBtn) {

        playAgainBtn.addEventListener("click", function () {

            startNewGame();

        });
    }


    // GO TO MENU BUTTON
    const goToMenuBtn =
        document.getElementById("goToMenuBtn");

    if (goToMenuBtn) {

        goToMenuBtn.addEventListener("click", function () {

            engine.stop();

            hideAllScreens();

            document.getElementById("menuScreen")
                .classList.remove("hidden");

        });
    }


    console.log("Power Plant Application Ready!");

});
