
/* =====================================
   G0278 - POWER PLANT
   COMPLETE GAME ENGINE
   LEVEL 1 + LEVEL 2 + OVERHEATING
===================================== */

(function (global) {
    "use strict";

    const PowerPlant = global.PowerPlant =
        global.PowerPlant || {};

    class GameEngine {

        constructor(canvas) {

            this.canvas = canvas;
            this.ctx = canvas.getContext("2d");

            this.width = canvas.width;
            this.height = canvas.height;

            this.running = false;
            this.animationId = null;

            this.currentLevel = 1;
            this.currentStage = 1;
            this.level2Unlocked = false;

            this.particles = [];

            this.generatorController =
                new PowerPlant.GeneratorController();

            this.hud = new PowerPlant.HUDController();

            this.hazardController =
                new PowerPlant.HazardController();

            this.hazardCheckTimer = 0;

            this.hud.updatePower(
                this.generatorController.getTotalPower()
            );

            this.createParticles();

            this.canvas.addEventListener("click", (event) => {
                this.handleCanvasClick(event);
            });
        }

        // CREATE BACKGROUND PARTICLES
        createParticles() {

            for (let i = 0; i < 35; i++) {

                this.particles.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    radius: Math.random() * 2 + 1,
                    speed: Math.random() * 0.5 + 0.2
                });

            }
        }

        // START GAME
        start() {

            if (this.running) return;

            this.running = true;
            this.loop();
        }

        // STOP GAME
        stop() {

            this.running = false;

            if (this.animationId) {

                cancelAnimationFrame(this.animationId);
                this.animationId = null;

            }
        }

        // GENERATOR CLICK CONTROL
        handleCanvasClick(event) {

            const rect = this.canvas.getBoundingClientRect();

            const x = (event.clientX - rect.left) *
                (this.width / rect.width);

            const y = (event.clientY - rect.top) *
                (this.height / rect.height);

            const cardWidth = 210;
            const cardGap = 30;
            const startX = 35;
            const cardY = 350;
            const cardHeight = 175;

            if (y < cardY || y > cardY + cardHeight) return;

            for (let i = 0; i < 4; i++) {

                const cardX =
                    startX + i * (cardWidth + cardGap);

                if (x >= cardX && x <= cardX + cardWidth) {

                    const generators =
                        this.generatorController.getGenerators();

                    const message =
                        document.getElementById("gameMessage");

                    // OVERHEATED GENERATOR
                    if (
                        this.currentLevel === 2 &&
                        this.hazardController.isGeneratorOverheated(i)
                    ) {

                        const restarted =
                            this.hazardController.restartGenerator(
                                i,
                                generators
                            );

                        if (restarted) {

                            if (message) {

                                message.textContent =
                                    generators[i].name +
                                    " RESTARTED! GENERATOR ONLINE.";

                                message.style.color = "#29F5A5";
                            }

                        } else {

                            if (message) {

                                message.textContent =
                                    generators[i].name +
                                    " IS TOO HOT! WAIT UNTIL TEMPERATURE IS 30% OR LOWER.";

                                message.style.color = "#FF6262";
                            }

                        }

                    } else {

                        // GENERATOR ON/OFF CONTROL
                        const total =
                            this.generatorController.toggleGenerator(i);

                        const generator = generators[i];

                        if (message) {

                            if (generator.active) {

                                message.textContent =
                                    generator.name +
                                    " SWITCHED ON! GENERATION: " +
                                    total + " MW";

                                message.style.color = "#29F5A5";

                            } else {

                                message.textContent =
                                    generator.name +
                                    " SWITCHED OFF! GENERATION: " +
                                    total + " MW";

                                message.style.color = "#FFCC55";

                            }
                        }
                    }

                    this.hud.updatePower(
                        this.generatorController.getTotalPower()
                    );

                    break;
                }
            }
        }

        // GAME UPDATE
        update() {

            const deltaTime = 1 / 60;

            this.hud.updateStability(deltaTime);
            this.hud.updateTimer(deltaTime);

            // TIME UP
            if (this.hud.time <= 0) {

                this.endGame("POWER FAILURE! TIME UP!");
                return;
            }

            // LEVEL 2 HAZARD AND OVERHEATING SYSTEM
            if (this.currentLevel === 2) {

                const wasActive =
                    this.hazardController.isActive();

                this.hazardController.update(deltaTime);

                // UPDATE GENERATOR TEMPERATURES
                this.hazardController.updateGeneratorHeat(
                    this.generatorController.getGenerators(),
                    deltaTime
                );

                this.hazardCheckTimer += deltaTime;

                // RANDOM HAZARD CHECK EVERY 10 SECONDS
                if (this.hazardCheckTimer >= 10) {

                    this.hazardCheckTimer = 0;

                    if (Math.random() < 0.35) {

                        this.hazardController.triggerHazard();

                    }
                }

                // SHOW ACTIVE WARNING - CYAN BLUE
                if (this.hazardController.isActive()) {

                    const message =
                        document.getElementById("gameMessage");

                    if (message) {

                        message.textContent =
                            this.hazardController.getMessage();

                        message.style.color = "#00D9FF";

                    }

                    // REDUCE GRID STABILITY DURING HAZARD
                    this.hud.stability = Math.max(
                        0,
                        this.hud.stability - 2 * deltaTime
                    );
                }

                // RESTORE MESSAGE AFTER WARNING
                if (
                    wasActive &&
                    !this.hazardController.isActive()
                ) {

                    const message =
                        document.getElementById("gameMessage");

                    if (message) {

                        message.textContent =
                            "GRID OPERATING NORMALLY";

                        message.style.color = "";

                    }
                }

                // UPDATE POWER AFTER EMERGENCY SHUTDOWN
                this.hud.updatePower(
                    this.generatorController.getTotalPower()
                );
            }

            // STABILITY REACHES 100%
            if (this.hud.stability >= 100) {

                this.hud.stability = 100;

                // LEVEL 2 COMPLETED
                if (this.currentLevel === 2) {

                    this.endGame("WIN");
                    return;
                }

                // LEVEL 1 - STAGE 1
                if (this.currentStage === 1) {

                    this.currentStage = 2;

                    this.hud.resetHUD(80, this.hud.time);

                    this.hud.updatePower(
                        this.generatorController.getTotalPower()
                    );

                    document.getElementById("gameMessage").textContent =
                        "STAGE 2! CITY DEMAND INCREASED TO 80 MW!";

                }

                // LEVEL 1 - STAGE 2
                else if (this.currentStage === 2) {

                    this.currentStage = 3;

                    this.hud.resetHUD(100, this.hud.time);

                    this.hud.updatePower(
                        this.generatorController.getTotalPower()
                    );

                    document.getElementById("gameMessage").textContent =
                        "STAGE 3! EMERGENCY DEMAND: 100 MW!";

                }

                // LEVEL 1 COMPLETED
                else {

                    this.endGame(
                        "LEVEL 1 COMPLETED! LEVEL 2 UNLOCKED!"
                    );

                    return;
                }
            }

            // PARTICLE ANIMATION
            this.particles.forEach(particle => {

                particle.y -= particle.speed;

                if (particle.y < 0) {

                    particle.y = this.height;
                    particle.x = Math.random() * this.width;

                }

            });
        }

        // GAME END CONDITIONS
        endGame(message) {

            this.stop();

            const gameMessage =
                document.getElementById("gameMessage");

            // LEVEL 1 COMPLETION
            if (
                message ===
                "LEVEL 1 COMPLETED! LEVEL 2 UNLOCKED!"
            ) {

                this.level2Unlocked = true;

                const unlockScreen =
                    document.getElementById("levelUnlockScreen");

                if (unlockScreen) {

                    unlockScreen.classList.remove("hidden");

                }

                console.log("LEVEL 2 IS NOW UNLOCKED!");

                return;
            }

            // LEVEL 2 FINAL VICTORY
            if (
                message === "WIN" &&
                this.currentLevel === 2
            ) {

                const completeScreen =
                    document.getElementById("gameCompleteScreen");

                if (completeScreen) {

                    completeScreen.classList.remove("hidden");

                }

                if (gameMessage) {

                    gameMessage.textContent =
                        "CONGRATULATIONS! YOU HAVE COMPLETED THE GAME!";

                    gameMessage.style.color = "#29F5A5";

                }

                console.log("GAME COMPLETED!");

                return;
            }

            // FAILURE MESSAGE
            if (gameMessage) {

                gameMessage.textContent = message;
                gameMessage.style.color = "#FF6262";

            }

            console.log(message);
        }

        // START LEVEL 2
        startLevel2() {

            if (!this.level2Unlocked) return;

            this.level2Unlocked = false;

            this.currentLevel = 2;
            this.currentStage = 1;

            const levelLabel =
                document.getElementById("levelLabel");

            if (levelLabel) {

                levelLabel.textContent = "LEVEL 2";

            }

            // HIDE LEVEL UNLOCK SCREEN
            const unlockScreen =
                document.getElementById("levelUnlockScreen");

            if (unlockScreen) {

                unlockScreen.classList.add("hidden");

            }

            // RESET GENERATORS
            this.generatorController.resetGenerators();

            // RESET HAZARDS AND TEMPERATURES
            this.hazardController.reset();
            this.hazardCheckTimer = 0;

            // RESET HUD
            this.hud.resetHUD(100, 150);

            this.hud.updatePower(
                this.generatorController.getTotalPower()
            );

            const gameMessage =
                document.getElementById("gameMessage");

            if (gameMessage) {

                gameMessage.textContent =
                    "LEVEL 2 STARTED! CITY DEMAND: 100 MW";

                gameMessage.style.color = "";

            }

            this.start();
        }

        // DRAW EVERYTHING
        draw() {

            const ctx = this.ctx;

            ctx.clearRect(
                0,
                0,
                this.width,
                this.height
            );

            this.drawBackground();
            this.drawParticles();
            this.drawPowerStation();
            this.drawPowerInformation();
            this.drawGenerators();
        }

        // BACKGROUND
        drawBackground() {

            const ctx = this.ctx;

            const gradient = ctx.createLinearGradient(
                0,
                0,
                0,
                this.height
            );

            gradient.addColorStop(0, "#10283d");
            gradient.addColorStop(1, "#06111e");

            ctx.fillStyle = gradient;

            ctx.fillRect(
                0,
                0,
                this.width,
                this.height
            );

            // BACKGROUND GRID
            ctx.strokeStyle = "rgba(40,169,255,0.12)";
            ctx.lineWidth = 1;

            for (let x = 0; x < this.width; x += 40) {

                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, this.height);
                ctx.stroke();

            }

            for (let y = 0; y < this.height; y += 40) {

                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(this.width, y);
                ctx.stroke();

            }

            ctx.fillStyle = "#101f2d";
            ctx.fillRect(0, 520, this.width, 30);
        }

        // PARTICLES
        drawParticles() {

            const ctx = this.ctx;

            this.particles.forEach(particle => {

                ctx.beginPath();

                ctx.arc(
                    particle.x,
                    particle.y,
                    particle.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = "#29f5a5";
                ctx.fill();

            });
        }

        // POWER STATION
        drawPowerStation() {

            const ctx = this.ctx;

            ctx.fillStyle = "#172e43";
            ctx.fillRect(410, 145, 180, 145);

            ctx.strokeStyle = "#28a9ff";
            ctx.lineWidth = 3;

            ctx.strokeRect(410, 145, 180, 145);

            ctx.fillStyle = "#203d55";
            ctx.fillRect(395, 130, 210, 18);

            ctx.fillStyle = "#25445c";

            ctx.fillRect(440, 85, 30, 50);
            ctx.fillRect(535, 100, 30, 35);

            ctx.fillStyle = "rgba(40,169,255,0.6)";

            for (let x = 435; x < 570; x += 45) {

                for (let y = 175; y < 260; y += 40) {

                    ctx.fillRect(x, y, 22, 18);

                }
            }

            ctx.fillStyle = "#29f5a5";
            ctx.font = "bold 15px Arial";
            ctx.textAlign = "center";

            ctx.fillText("POWER STATION", 500, 310);

            ctx.strokeStyle = "#29f5a5";
            ctx.lineWidth = 3;

            ctx.beginPath();

            ctx.moveTo(0, 290);
            ctx.lineTo(410, 290);

            ctx.moveTo(590, 290);
            ctx.lineTo(1000, 290);

            ctx.stroke();
        }

        // POWER INFORMATION AND HUD
        drawPowerInformation() {

            const ctx = this.ctx;

            const total =
                this.generatorController.getTotalPower();

            const demand = this.hud.cityDemand;

            const status = this.hud.getStatus();

            ctx.textAlign = "center";

            // HEADING
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 23px Arial";

            ctx.fillText(
                "POWER GRID MONITOR",
                500,
                35
            );

            // LEVEL AND STAGE - CYAN BLUE
            ctx.fillStyle = "#00D9FF";
            ctx.font = "bold 16px Arial";

            ctx.fillText(
                "LEVEL " + this.currentLevel +
                (this.currentLevel === 1
                    ? " - STAGE " + this.currentStage + " / 3"
                    : " - FINAL CHALLENGE"),
                500,
                130
            );

            // TIMER
            const remainingTime =
                Math.ceil(this.hud.time);

            const minutes =
                Math.floor(remainingTime / 60);

            const seconds =
                remainingTime % 60;

            ctx.textAlign = "right";

            ctx.fillStyle = remainingTime <= 20
                ? "#ff6262"
                : "#29f5a5";

            ctx.font = "bold 20px Arial";

            ctx.fillText(
                "TIME: " + minutes + ":" +
                String(seconds).padStart(2, "0"),
                950,
                35
            );

            // GENERATION
            ctx.textAlign = "center";

            ctx.font = "bold 18px Arial";
            ctx.fillStyle = "#29f5a5";

            ctx.fillText(
                "GENERATION: " + total + " MW",
                280,
                75
            );

            // CITY DEMAND
            ctx.fillStyle = "#28a9ff";

            ctx.fillText(
                "CITY DEMAND: " + demand + " MW",
                720,
                75
            );

            // GRID STATUS
            ctx.font = "bold 16px Arial";

            ctx.fillStyle = total === demand
                ? "#29f5a5"
                : "#ffcc55";

            ctx.fillText(
                status,
                500,
                105
            );

            // GRID STABILITY
            const stability =
                Math.round(this.hud.stability);

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px Arial";

            ctx.fillText(
                "GRID STABILITY: " + stability + "%",
                500,
                325
            );

            // STABILITY BACKGROUND
            ctx.fillStyle = "#263b4d";

            ctx.fillRect(
                350,
                335,
                300,
                10
            );

            // STABILITY PROGRESS
            ctx.fillStyle = stability >= 70
                ? "#29f5a5"
                : stability >= 40
                    ? "#ffcc55"
                    : "#ff6262";

            ctx.fillRect(
                350,
                335,
                300 * stability / 100,
                10
            );
        }

        // GENERATOR CARDS
        drawGenerators() {

            const ctx = this.ctx;

            const generators =
                this.generatorController.getGenerators();

            const cardWidth = 210;
            const cardGap = 30;
            const startX = 35;
            const cardY = 350;

            generators.forEach((generator, index) => {

                const x =
                    startX + index * (cardWidth + cardGap);

                const overheated =
                    this.currentLevel === 2 &&
                    this.hazardController.isGeneratorOverheated(index);

                const heat =
                    this.currentLevel === 2
                        ? this.hazardController.getGeneratorHeat(index)
                        : 0;

                // CARD BACKGROUND
                ctx.fillStyle = "#172e43";

                ctx.fillRect(
                    x,
                    cardY,
                    cardWidth,
                    175
                );

                // CARD BORDER
                ctx.strokeStyle = overheated
                    ? "#ff6262"
                    : generator.active
                        ? "#29f5a5"
                        : "#557087";

                ctx.lineWidth = 3;

                ctx.strokeRect(
                    x,
                    cardY,
                    cardWidth,
                    175
                );

                // GENERATOR NAME
                ctx.textAlign = "center";

                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 17px Arial";

                ctx.fillText(
                    generator.name,
                    x + cardWidth / 2,
                    cardY + 30
                );

                // POWER
                ctx.fillStyle = "#28a9ff";
                ctx.font = "bold 22px Arial";

                ctx.fillText(
                    generator.power + " MW",
                    x + cardWidth / 2,
                    cardY + 65
                );

                // GENERATOR STATUS
                ctx.fillStyle = overheated
                    ? "#ff6262"
                    : generator.active
                        ? "#29f5a5"
                        : "#ffcc55";

                ctx.font = "bold 15px Arial";

                ctx.fillText(
                    overheated
                        ? "OVERHEATED"
                        : generator.active
                            ? "ON"
                            : "OFF",
                    x + cardWidth / 2,
                    cardY + 95
                );

                // TEMPERATURE LABEL
                ctx.fillStyle = "#ffffff";
                ctx.font = "12px Arial";

                ctx.fillText(
                    this.currentLevel === 2
                        ? "TEMPERATURE: " + Math.round(heat) + "%"
                        : "TEMPERATURE: --",
                    x + cardWidth / 2,
                    cardY + 118
                );

                // TEMPERATURE BAR BACKGROUND
                ctx.fillStyle = "#263b4d";

                ctx.fillRect(
                    x + 25,
                    cardY + 126,
                    160,
                    9
                );

                // TEMPERATURE BAR
                const heatColor = heat >= 75
                    ? "#ff6262"
                    : heat >= 45
                        ? "#ffcc55"
                        : "#29f5a5";

                ctx.fillStyle = this.currentLevel === 2
                    ? heatColor
                    : "#557087";

                ctx.fillRect(
                    x + 25,
                    cardY + 126,
                    160 * heat / 100,
                    9
                );

                // CLICK INSTRUCTION
                ctx.fillStyle = "#ffffff";
                ctx.font = "11px Arial";

                ctx.fillText(
                    overheated
                        ? "CLICK TO RESTART"
                        : "CLICK TO SWITCH",
                    x + cardWidth / 2,
                    cardY + 157
                );

            });
        }

        // GAME LOOP
        loop() {

            if (!this.running) return;

            this.update();
            this.draw();

            if (this.running) {

                this.animationId =
                    requestAnimationFrame(() => this.loop());

            }
        }
    }

    PowerPlant.GameEngine = GameEngine;

})(window);
