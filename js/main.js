
/* =====================================
   G0278 - POWER PLANT
   MAIN APPLICATION
   FINAL MENU AND NAVIGATION POLISH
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

    // ALL GAME SCREENS
    const screens = [
        "menuScreen",
        "instructionsScreen",
        "gameScreen",
        "levelUnlockScreen",
        "gameCompleteScreen"
    ];

    // HIDE ALL SCREENS
    function hideAllScreens() {

        screens.forEach(function (id) {

            const screen = document.getElementById(id);

            if (screen) {
                screen.classList.add("hidden");
            }

        });
    }

    // SHOW SELECTED SCREEN
    function showScreen(screenId) {

        hideAllScreens();

        const screen = document.getElementById(screenId);

        if (screen) {
            screen.classList.remove("hidden");
        } else {
            console.error("Screen not found:", screenId);
        }
    }

    // RETURN TO MAIN MENU
    function goToMenu() {

        engine.stop();

        showScreen("menuScreen");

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

        showScreen("gameScreen");

        engine.start();

        console.log("New Game Started!");

    }

    // START BUTTON
    const startButton =
        document.getElementById("startBtn");

    if (startButton) {

        startButton.addEventListener("click", startNewGame);

    }

    // HOW TO PLAY BUTTON
    const howToButton =
        document.getElementById("howToBtn");

    if (howToButton) {

        howToButton.addEventListener("click", function () {

            showScreen("instructionsScreen");

        });

    }

    // BACK BUTTON
    const backButton =
        document.getElementById("backBtn");

    if (backButton) {

        backButton.addEventListener("click", function () {

            showScreen("menuScreen");

        });

    }

    // HOME BUTTON
    const homeButton =
        document.getElementById("homeBtn");

    if (homeButton) {

        homeButton.addEventListener("click", goToMenu);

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

            if (!engine.level2Unlocked) {
                console.warn("Level 2 is not unlocked yet!");
                return;
            }

            showScreen("gameScreen");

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

        menuButton.addEventListener("click", goToMenu);

    }

    // INITIAL SCREEN
    showScreen("menuScreen");

    console.log("Power Plant Application Ready!");

});
