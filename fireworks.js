
const canvas = document.getElementById("fireworksCanvas");
const ctx = canvas.getContext("2d");

let width;
let height;

let fireworks = [];
let particles = [];

const colors = [
    "#FFD700",
    "#FFB347",
    "#FFFFFF",
    "#66CCFF",
    "#FF69B4",
    "#C084FC",
    "#FF5555",
    "#F8E7B0"
];

const GOLD = "#FFD700";

const MAX_PARTICLES = 1800;

// ========================================
// CANVAS
// ========================================

function resizeCanvas() {

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


// ========================================
// AUDIO ENGINE
// ========================================

let audioContext = null;

function initialiseAudio() {

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (!audioContext) {
        audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playFireworkSound(intensity = 1) {

    if (!audioContext) return;

    const now = audioContext.currentTime;
    const power = Math.min(intensity, 2.2);

    // Sharp explosion crack

    const buffer = audioContext.createBuffer(
        1,
        audioContext.sampleRate * 0.4,
        audioContext.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;

    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1200;

    const crackVolume = audioContext.createGain();

    crackVolume.gain.setValueAtTime(0.0001, now);

    crackVolume.gain.exponentialRampToValueAtTime(
        0.35 * power,
        now + 0.015
    );

    crackVolume.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.4
    );

    noise.connect(filter);
    filter.connect(crackVolume);
    crackVolume.connect(audioContext.destination);

    noise.start(now);
    noise.stop(now + 0.4);

    // Deep cinematic boom

    const boom = audioContext.createOscillator();
    const boomVolume = audioContext.createGain();

    boom.type = "sine";

    boom.frequency.setValueAtTime(100, now);

    boom.frequency.exponentialRampToValueAtTime(
        35,
        now + 0.3
    );

    boomVolume.gain.setValueAtTime(0.0001, now);

    boomVolume.gain.exponentialRampToValueAtTime(
        0.25 * power,
        now + 0.02
    );

    boomVolume.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.35
    );

    boom.connect(boomVolume);
    boomVolume.connect(audioContext.destination);

    boom.start(now);
    boom.stop(now + 0.35);
}


// ========================================
// PARTICLE ENGINE
// ========================================

class Particle {

    constructor(x, y, color, angle, speed, options = {}) {

        this.x = x;
        this.y = y;

        this.color = color;

        this.velocityX = Math.cos(angle) * speed;
        this.velocityY = Math.sin(angle) * speed;

        this.alpha = 1;

        this.friction = options.friction ?? 0.982;
        this.gravity = options.gravity ?? 0.045;

        this.size = options.size ?? 2;

        this.decay = options.decay ?? 0.012;

        this.twinkle = Math.random() * 0.15;

        this.history = [];

        this.maxHistory = options.trail ? 4 : 0;
    }

    update() {

        if (this.maxHistory > 0) {

            this.history.push({
                x: this.x,
                y: this.y
            });

            if (this.history.length > this.maxHistory) {
                this.history.shift();
            }
        }

        this.velocityX *= this.friction;
        this.velocityY *= this.friction;

        this.velocityY += this.gravity;

        this.x += this.velocityX;
        this.y += this.velocityY;

        this.alpha -= this.decay;

    }

    draw() {

        if (this.alpha <= 0) return;

        ctx.save();

        ctx.globalAlpha = Math.max(0, this.alpha);

        // Sparkling tail

        if (this.history.length > 1) {

            ctx.beginPath();

            ctx.moveTo(this.history[0].x, this.history[0].y);

            for (const point of this.history) {
                ctx.lineTo(point.x, point.y);
            }

            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.size * 0.7;
            ctx.stroke();
        }

        // Glowing particle

        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;

        ctx.fillStyle = this.color;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size + Math.sin(Date.now() * 0.01) * this.twinkle,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }
}


// ========================================
// FIREWORK PROJECTILE
// ========================================

class Firework {

    constructor(targetX, targetY, color, style) {

        this.x = targetX;
        this.y = height + 15;

        this.targetX = targetX;
        this.targetY = targetY;

        this.color = color;
        this.style = style;

        this.speed = 8 + Math.random() * 2;

        this.trail = [];

        this.done = false;
    }

    update() {

        this.trail.push({
            x: this.x,
            y: this.y
        });

        if (this.trail.length > 9) {
            this.trail.shift();
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.speed + 5) {

            this.done = true;

            createExplosion(
                this.x,
                this.y,
                this.color,
                1,
                this.style
            );

        } else {

            this.x += (dx / distance) * this.speed;
            this.y += (dy / distance) * this.speed;
        }
    }

    draw() {

        ctx.save();

        ctx.beginPath();

        ctx.moveTo(this.x, this.y);

        for (const point of this.trail) {
            ctx.lineTo(point.x, point.y);
        }

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;

        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;

        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}


// ========================================
// EXPLOSION STYLES
// ========================================

function createExplosion(
    x,
    y,
    color,
    intensity = 1,
    style = "random"
) {

    if (style === "random") {

        const styles = [
            "chrysanthemum",
            "peony",
            "willow",
            "comet"
        ];

        style = styles[
            Math.floor(Math.random() * styles.length)
        ];
    }

    playFireworkSound(intensity);

    const count = Math.floor(
        Math.min(140 * intensity, 300)
    );

    // CHRYSANTHEMUM

    if (style === "chrysanthemum") {

        for (let i = 0; i < count; i++) {

            const angle =
                (Math.PI * 2 * i) / count +
                (Math.random() - 0.5) * 0.08;

            const speed =
                (3 + Math.random() * 4) * intensity;

            particles.push(
                new Particle(
                    x,
                    y,
                    i % 5 === 0 ? GOLD : color,
                    angle,
                    speed,
                    {
                        size: 1.8 + Math.random() * 1.5,
                        friction: 0.985,
                        gravity: 0.035,
                        decay: 0.010,
                        trail: true
                    }
                )
            );
        }
    }


    // GOLDEN RING + SECONDARY STARBURST

    else if (style === "goldenRing") {

        // PHASE 1: Perfect golden circle

        const ringCount = Math.floor(110 * intensity);

        for (let i = 0; i < ringCount; i++) {

            const angle =
                (Math.PI * 2 * i) / ringCount;

            const speed =
                (5.2 + Math.random() * 0.35) * intensity;

            particles.push(
                new Particle(
                    x,
                    y,
                    i % 4 === 0 ? "#FFFFFF" : GOLD,
                    angle,
                    speed,
                    {
                        size: 2 + Math.random() * 1.2,
                        friction: 0.989,
                        gravity: 0.025,
                        decay: 0.008,
                        trail: true
                    }
                )
            );
        }

        // PHASE 2: Secondary starburst

        setTimeout(() => {

            createExplosion(
                x,
                y,
                "#FFD700",
                intensity * 0.85,
                "starburst"
            );

        }, 550);
    }

    // SECONDARY STARBURST

    else if (style === "starburst") {

        const starCount = Math.floor(95 * intensity);

        for (let i = 0; i < starCount; i++) {

            const angle =
                (Math.PI * 2 * i) / starCount;

            const speed =
                (2.5 + Math.random() * 5) * intensity;

            const color = [
                "#FFD700",
                "#FFFFFF",
                "#FFF0B0",
                "#F8C8DC"
            ][i % 4];

            particles.push(
                new Particle(
                    x,
                    y,
                    color,
                    angle,
                    speed,
                    {
                        size: 1.5 + Math.random() * 2,
                        friction: 0.982,
                        gravity: 0.035,
                        decay: 0.012,
                        trail: true
                    }
                )
            );
        }
    }


    // SIGNATURE GOLDEN STAR

    else if (style === "goldenStar") {

        const points = [];

        const outerRadius = 7 * intensity;
        const innerRadius = 3.1 * intensity;

        // Generate five-point star coordinates

        for (let i = 0; i < 10; i++) {

            const angle =
                -Math.PI / 2 + i * Math.PI / 5;

            const radius =
                i % 2 === 0 ? outerRadius : innerRadius;

            points.push({
                x: x + Math.cos(angle) * radius,
                y: y + Math.sin(angle) * radius
            });
        }

        // Draw star outline using glowing particles

        for (let i = 0; i < points.length; i++) {

            const start = points[i];
            const end = points[(i + 1) % points.length];

            const dx = end.x - start.x;
            const dy = end.y - start.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            const steps = Math.floor(distance / 2);

            for (let j = 0; j <= steps; j++) {

                const progress = j / steps;

                const px = start.x + dx * progress;
                const py = start.y + dy * progress;

                particles.push(
                    new Particle(
                        px,
                        py,
                        GOLD,
                        Math.random() * Math.PI * 2,
                        0.3 + Math.random() * 0.5,
                        {
                            size: 1.8,
                            friction: 0.99,
                            gravity: 0.01,
                            decay: 0.006
                        }
                    )
                );
            }
        }

        // Delayed starburst

        setTimeout(() => {

            createExplosion(
                x,
                y,
                GOLD,
                intensity * 0.9,
                "starburst"
            );

        }, 900);
    }



    // PEONY

    else if (style === "peony") {

        for (let i = 0; i < count; i++) {

            const angle = Math.random() * Math.PI * 2;

            const speed =
                (Math.random() * 6 + 1.5) * intensity;

            particles.push(
                new Particle(
                    x,
                    y,
                    i % 7 === 0 ? "#FFFFFF" : color,
                    angle,
                    speed,
                    {
                        size: 1.5 + Math.random() * 2,
                        friction: 0.982,
                        gravity: 0.045,
                        decay: 0.013,
                        trail: false
                    }
                )
            );
        }
    }


    // GOLDEN WILLOW

    else if (style === "willow") {

        for (let i = 0; i < count; i++) {

            const angle = Math.random() * Math.PI * 2;

            const speed =
                (Math.random() * 4 + 1) * intensity;

            particles.push(
                new Particle(
                    x,
                    y,
                    Math.random() > 0.3 ? GOLD : "#FFF0B0",
                    angle,
                    speed,
                    {
                        size: 1.5 + Math.random() * 1.5,
                        friction: 0.992,
                        gravity: 0.075,
                        decay: 0.005,
                        trail: true
                    }
                )
            );
        }
    }


    // COMET BURST

    else if (style === "comet") {

        for (let i = 0; i < count; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            const speed =
                (Math.random() * 5 + 2) * intensity;

            particles.push(
                new Particle(
                    x,
                    y,
                    i % 3 === 0 ? "#FFFFFF" : color,
                    angle,
                    speed,
                    {
                        size: 2 + Math.random() * 2,
                        friction: 0.978,
                        gravity: 0.035,
                        decay: 0.009,
                        trail: true
                    }
                )
            );
        }
    }


    // GOLDEN SECONDARY SPARKLES

    for (let i = 0; i < 20 * intensity; i++) {

        const angle = Math.random() * Math.PI * 2;

        particles.push(
            new Particle(
                x,
                y,
                GOLD,
                angle,
                Math.random() * 3 + 1,
                {
                    size: 1.4,
                    friction: 0.98,
                    gravity: 0.04,
                    decay: 0.016
                }
            )
        );
    }

    // Prevent excessive particle accumulation

    if (particles.length > MAX_PARTICLES) {
        particles.splice(
            0,
            particles.length - MAX_PARTICLES
        );
    }
}


// ========================================
// LAUNCH FIREWORKS
// ========================================

function launchFirework(x, y, intensity = 1) {

    initialiseAudio();

    const color =
        colors[Math.floor(Math.random() * colors.length)];

    if (intensity > 1) {

        createExplosion(
            x,
            y,
            color,
            intensity,
            "random"
        );

    } else {

        const styles = [
            "chrysanthemum",
            "peony",
            "willow",
            "comet",
            "goldenRing",
            "goldenStar",
        ];

        const style =
            styles[Math.floor(Math.random() * styles.length)];

        fireworks.push(
            new Firework(x, y, color, style)
        );
    }
}

window.launchFirework = launchFirework;


// ========================================
// ANIMATION LOOP
// ========================================

function animate() {

    requestAnimationFrame(animate);

    ctx.clearRect(0, 0, width, height);

    // Projectiles

    for (let i = fireworks.length - 1; i >= 0; i--) {

        const firework = fireworks[i];

        firework.update();
        firework.draw();

        if (firework.done) {
            fireworks.splice(i, 1);
        }
    }

    // Explosion particles

    for (let i = particles.length - 1; i >= 0; i--) {

        const particle = particles[i];

        particle.update();
        particle.draw();

        if (particle.alpha <= 0) {
            particles.splice(i, 1);
        }
    }
}

animate();


// ========================================
// GRAND FINALE
// ========================================

let finaleInterval = null;
let finaleTimeouts = [];

function stopGrandFinale() {
    const finaleScreen = document.getElementById("finaleScreen");

if (finaleScreen) {
    finaleScreen.classList.remove("reveal-content");
}

    if (finaleInterval) {

        clearInterval(finaleInterval);
        finaleInterval = null;
    }

    finaleTimeouts.forEach(clearTimeout);

    finaleTimeouts = [];
}
if (window.stopGoldenParticles) {
    window.stopGoldenParticles();
}

window.stopGrandFinale = stopGrandFinale;


window.startGrandFinale = function () {

    stopGrandFinale();
    const finaleScreen = document.getElementById("finaleScreen");

if (finaleScreen) {
    finaleScreen.classList.remove("reveal-content");
}

    initialiseAudio();

    // Opening celebration

    for (let i = 0; i < 12; i++) {

        const timeout = setTimeout(() => {

            const x = width * (0.1 + Math.random() * 0.8);

            const y = height * (0.1 + Math.random() * 0.45);

            launchFirework(x, y, 2.2);

        }, i * 180);

        finaleTimeouts.push(timeout);
    }
    if (window.startGoldenParticles) {
    window.startGoldenParticles();
}
    // SIGNATURE GOLDEN STAR

const starTimeout = setTimeout(() => {

    createExplosion(
        width / 2,
        height * 0.32,
        GOLD,
        1.5,
        "goldenStar"
    );

}, 2800);
// SYNCHRONISED TYPOGRAPHY REVEAL

const revealTimeout = setTimeout(() => {

    if (finaleScreen) {
        finaleScreen.classList.add("reveal-content");
    }

}, 3900);

finaleTimeouts.push(revealTimeout);

finaleTimeouts.push(starTimeout);

    // Continuous fireworks

    finaleInterval = setInterval(() => {

        const x = width * (0.1 + Math.random() * 0.8);

        const y = height * (0.1 + Math.random() * 0.5);

        launchFirework(x, y);

        if (Math.random() > 0.4) {

            const timeout = setTimeout(() => {

                launchFirework(
                    width * (0.1 + Math.random() * 0.8),
                    height * (0.1 + Math.random() * 0.45),
                    1.8
                );

            }, 250);

            finaleTimeouts.push(timeout);
        }

    }, 650);
};
