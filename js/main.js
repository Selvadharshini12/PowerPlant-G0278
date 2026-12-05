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

    const engine = new PowerPlant.GameEngine(canvas);

    // HIDE ALL SCREENS
    function hideAllScreens() {

        const screens = [
            "menuScreen",
            "instructionsScreen",
            "gameScreen",
            "levelUnlockScreen",
            "gameCompleteScreen"
        ];

        screens.forEach(function (id) {

            const screen = document.getElementById(id);

            if (screen) {
                screen.classList.add("hidden");
            }

        });
    }

    // START NEW GAME
    function startNewGame() {

        engine.stop();

        engine.currentLevel = 1;
        engine.currentStage = 1;
        engine.level2Unlocked = false;

        engine.generatorController.resetGenerators();
        engine.hazardController.reset();

        engine.hazardCheckTimer = 0;

        engine.hud.resetHUD(60, 180);

        const generators =
            engine.generatorController.getGenerators();

        if (generators.length > 0) {
            generators[0].active = true;
        }

        engine.hud.updatePower(
            engine.generatorController.getTotalPower()
        );

        const levelLabel =
            document.getElementById("levelLabel");

        if (levelLabel) {
            levelLabel.textContent = "LEVEL 1";
        }

        const message =
            document.getElementById("gameMessage");

        if (message) {
            message.textContent =
                "POWER PLANT ONLINE! MAINTAIN GRID STABILITY.";

            message.style.color = "";
        }

        hideAllScreens();

        document.getElementById("gameScreen")
            .classList.remove("hidden");

        engine.start();

    }

    // START BUTTON
    const startButton =
        document.getElementById("startBtn");

    if (startButton) {
        startButton.addEventListener("click", startNewGame);
    }

    // HOME BUTTON
    const homeButton =
        document.getElementById("homeBtn");

    if (homeButton) {

        homeButton.addEventListener("click", function () {

            engine.stop();

            hideAllScreens();

            document.getElementById("menuScreen")
                .classList.remove("hidden");

        });

    }

    // RESTART BUTTON
    const restartButton =
        document.getElementById("restartBtn");

    if (restartButton) {
        restartButton.addEventListener("click", startNewGame);
    }

    // CONTINUE TO LEVEL 2
    const continueButton =
        document.getElementById("continueLevel2Btn");

    if (continueButton) {

        continueButton.addEventListener("click", function () {

            hideAllScreens();

            document.getElementById("gameScreen")
                .classList.remove("hidden");

            engine.startLevel2();

        });

    }

    // PLAY AGAIN BUTTON
    const playAgainButton =
        document.getElementById("playAgainBtn");

    if (playAgainButton) {
        playAgainButton.addEventListener("click", startNewGame);
    }

    // GO TO MENU BUTTON
    const menuButton =
        document.getElementById("goToMenuBtn");

    if (menuButton) {

        menuButton.addEventListener("click", function () {

            engine.stop();

            hideAllScreens();

            document.getElementById("menuScreen")
                .classList.remove("hidden");

        });

    }

    // INITIAL SCREEN
    hideAllScreens();

    document.getElementById("menuScreen")
        .classList.remove("hidden");

    console.log("Power Plant Application Ready!");

});