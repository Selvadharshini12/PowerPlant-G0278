
/* =====================================
   G0278 - POWER PLANT
   LEVEL 1 GAME ENGINE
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

            this.hud.updatePower(
                this.generatorController.getTotalPower()
            );

            this.createParticles();

            this.canvas.addEventListener("click", (event) => {
                this.handleCanvasClick(event);
            });
        }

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

        start() {
            if (this.running) return;

            this.running = true;
            this.loop();
        }

 stop() {
    this.running = false;

    if (this.animationId) {
        cancelAnimationFrame(this.animationId);
    }
}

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

            if (y < cardY || y > cardY + 160) return;

            for (let i = 0; i < 4; i++) {
                const cardX = startX + i * (cardWidth + cardGap);

                if (x >= cardX && x <= cardX + cardWidth) {

                    const total = this.generatorController
                        .toggleGenerator(i);

                    this.hud.updatePower(total);
                    

                    const message =
                        document.getElementById("gameMessage");

                    if (message) {
                        message.textContent =
                            this.hud.getStatus() +
                            " | GENERATION: " + total + " MW";
                    }

                    break;
                }
            }
        }


update() {
    this.hud.updateStability(1 / 60);
    this.hud.updateTimer(1 / 60);

    if (this.hud.time <= 0) {
        this.endGame("POWER FAILURE! TIME UP!");
        return;
    }

    if (this.hud.stability >= 100) {
        this.hud.stability = 100;

        if (this.currentStage === 1) {
            this.currentStage = 2;
            this.hud.resetHUD(80, this.hud.time);
            this.hud.updatePower(
                this.generatorController.getTotalPower()
            );
            document.getElementById("gameMessage").textContent =
                "STAGE 2! CITY DEMAND INCREASED TO 80 MW!";
        }
        else if (this.currentStage === 2) {
            this.currentStage = 3;
            this.hud.resetHUD(100, this.hud.time);
            this.hud.updatePower(
                this.generatorController.getTotalPower()
            );
            document.getElementById("gameMessage").textContent =
                "STAGE 3! EMERGENCY DEMAND: 100 MW!";
        }
        else {
            this.endGame("LEVEL 1 COMPLETED! LEVEL 2 UNLOCKED!");
            return;
        }
    }

    this.particles.forEach(particle => {
        particle.y -= particle.speed;

        if (particle.y < 0) {
            particle.y = this.height;
            particle.x = Math.random() * this.width;
        }
    });
}
endGame(message) {
    this.stop();

    if (message === "LEVEL 1 COMPLETED! LEVEL 2 UNLOCKED!") {
        this.level2Unlocked = true;
    }

    const gameMessage = document.getElementById("gameMessage");

    if (gameMessage) {
        gameMessage.textContent = message;
    }

    console.log(message);
}


        draw() {
            const ctx = this.ctx;

            ctx.clearRect(0, 0, this.width, this.height);

            this.drawBackground();
            this.drawParticles();
            this.drawPowerStation();
            this.drawPowerInformation(ctx.fillText("POWER GRID MONITOR", 500, 35));
            ctx.textAlign = "center";
ctx.fillStyle = "#ffcc55";
ctx.font = "bold 16px Arial";
ctx.fillText(
    "LEVEL 1 - STAGE " + this.currentStage + " / 3",
    500,
    130
);
            this.drawGenerators();
        }

        drawBackground() {
            const ctx = this.ctx;

            const gradient = ctx.createLinearGradient(
                0, 0, 0, this.height
            );

            gradient.addColorStop(0, "#10283d");
            gradient.addColorStop(1, "#06111e");

            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, this.width, this.height);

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

        drawPowerInformation() {
            const ctx = this.ctx;

            const total = this.generatorController.getTotalPower();
            const demand = this.hud.cityDemand;
            const status = this.hud.getStatus();

            ctx.textAlign = "center";

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 23px Arial";
            ctx.fillText("POWER GRID MONITOR", 500, 35);
            // Countdown Timer
const remainingTime = Math.ceil(this.hud.time);
const minutes = Math.floor(remainingTime / 60);
const seconds = remainingTime % 60;

ctx.textAlign = "right";
ctx.fillStyle = remainingTime <= 20 ? "#ff6262" : "#29f5a5";
ctx.font = "bold 20px Arial";

ctx.fillText(
    "TIME: " + minutes + ":" + String(seconds).padStart(2, "0"),
    950,
    35
);

ctx.textAlign = "center";

            ctx.font = "bold 18px Arial";
            ctx.fillStyle = "#29f5a5";
            ctx.fillText("GENERATION: " + total + " MW", 280, 75);

            ctx.fillStyle = "#28a9ff";
            ctx.fillText("CITY DEMAND: " + demand + " MW", 720, 75);

            ctx.font = "bold 16px Arial";
            ctx.fillStyle = total === demand ? "#29f5a5" : "#ffcc55";
            ctx.fillText(status, 500, 105);

            // Grid Stability Meter
            const stability = Math.round(this.hud.stability);

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "GRID STABILITY: " + stability + "%",
                500,
                325
            );

            // Stability background
            ctx.fillStyle = "#263b4d";
            ctx.fillRect(350, 335, 300, 10);

            // Stability progress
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

        drawGenerators() {
            const ctx = this.ctx;

            const generators =
                this.generatorController.getGenerators();

            const cardWidth = 210;
            const cardGap = 30;
            const startX = 35;
            const cardY = 350;

            generators.forEach((generator, index) => {

                const x = startX + index * (cardWidth + cardGap);

                ctx.fillStyle = "#172e43";
                ctx.fillRect(x, cardY, cardWidth, 155);

                ctx.strokeStyle = generator.active
                    ? "#29f5a5"
                    : "#557087";

                ctx.lineWidth = 3;
                ctx.strokeRect(x, cardY, cardWidth, 155);

                ctx.textAlign = "center";

                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 17px Arial";
                ctx.fillText(
                    generator.name,
                    x + cardWidth / 2,
                    cardY + 35
                );

                ctx.fillStyle = "#28a9ff";
                ctx.font = "bold 22px Arial";
                ctx.fillText(
                    generator.power + " MW",
                    x + cardWidth / 2,
                    cardY + 75
                );

                ctx.fillStyle = generator.active
                    ? "#29f5a5"
                    : "#ff6262";

                ctx.font = "bold 16px Arial";
                ctx.fillText(
                    generator.active ? "ON" : "OFF",
                    x + cardWidth / 2,
                    cardY + 110
                );

                ctx.fillStyle = "#ffffff";
                ctx.font = "12px Arial";
                ctx.fillText(
                    "CLICK TO SWITCH",
                    x + cardWidth / 2,
                    cardY + 138
                );
            });
        }

        loop() {
            if (!this.running) return;

            this.update();
            this.draw();

            this.animationId =
                requestAnimationFrame(() => this.loop());
        }
    }

    PowerPlant.GameEngine = GameEngine;

})(window);
