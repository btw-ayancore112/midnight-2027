
const goldenCanvas =
    document.getElementById("goldenParticlesCanvas");

const goldenCtx = goldenCanvas.getContext("2d");

let goldenWidth;
let goldenHeight;

let goldenParticles = [];

const GOLDEN_PARTICLE_COUNT = 75;

function resizeGoldenCanvas() {

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    goldenWidth = window.innerWidth;
    goldenHeight = window.innerHeight;

    goldenCanvas.width = goldenWidth * dpr;
    goldenCanvas.height = goldenHeight * dpr;

    goldenCanvas.style.width = goldenWidth + "px";
    goldenCanvas.style.height = goldenHeight + "px";

    goldenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeGoldenCanvas);

resizeGoldenCanvas();


// =====================================
// GOLDEN PARTICLE CLASS
// =====================================

class GoldenParticle {

    constructor(randomPosition = true) {

        this.x = Math.random() * goldenWidth;

        this.y = randomPosition
            ? Math.random() * goldenHeight
            : goldenHeight + 10;

        this.radius = Math.random() * 1.8 + 0.5;

        this.speedX = (Math.random() - 0.5) * 0.35;

        this.speedY = -(Math.random() * 0.45 + 0.12);

        this.alpha = Math.random() * 0.5 + 0.2;

        this.phase = Math.random() * Math.PI * 2;

        this.twinkleSpeed = Math.random() * 0.035 + 0.01;

        this.glow = Math.random() > 0.8;
    }

    update() {

        this.x += this.speedX;
        this.y += this.speedY;

        this.phase += this.twinkleSpeed;

        if (this.y < -10) {

            this.y = goldenHeight + 10;

            this.x = Math.random() * goldenWidth;
        }

        if (this.x < -10) {
            this.x = goldenWidth + 10;
        }

        if (this.x > goldenWidth + 10) {
            this.x = -10;
        }
    }

    draw() {

        const twinkle =
            0.5 + Math.sin(this.phase) * 0.5;

        const opacity = this.alpha * twinkle;

        goldenCtx.save();

        goldenCtx.globalAlpha = opacity;

        goldenCtx.fillStyle =
            this.glow ? "#FFF4CE" : "#E9C88E";

        if (this.glow) {

            goldenCtx.shadowBlur = 15;

            goldenCtx.shadowColor = "#FFD700";
        }

        goldenCtx.beginPath();

        goldenCtx.arc(
            this.x,
            this.y,
            this.radius,
            0,
            Math.PI * 2
        );

        goldenCtx.fill();

        goldenCtx.restore();
    }
}


// =====================================
// INITIALISE PARTICLES
// =====================================

function initialiseGoldenParticles() {

    goldenParticles = [];

    for (let i = 0; i < GOLDEN_PARTICLE_COUNT; i++) {

        goldenParticles.push(
            new GoldenParticle(true)
        );
    }
}

initialiseGoldenParticles();


// =====================================
// ANIMATION
// =====================================

let goldenAnimationRunning = true;

function animateGoldenParticles() {

    if (!goldenAnimationRunning) return;

    requestAnimationFrame(animateGoldenParticles);

    goldenCtx.clearRect(
        0,
        0,
        goldenWidth,
        goldenHeight
    );

    for (const particle of goldenParticles) {

        particle.update();

        particle.draw();
    }
}

animateGoldenParticles();


// =====================================
// CONTROL
// =====================================

window.startGoldenParticles = function () {

    goldenCanvas.classList.add("active");
};

window.stopGoldenParticles = function () {

    goldenCanvas.classList.remove("active");
};
