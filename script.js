
const homeScreen = document.getElementById("homeScreen");
const countdownScreen = document.getElementById("countdownScreen");
const finaleScreen = document.getElementById("finaleScreen");

const enterButton = document.getElementById("enterButton");
const backButton = document.getElementById("backButton");

// ===================================
// MUSIC CONTROLLER
// ===================================

const homeMusic = new Audio("assets/music/homepage.mp3");
const countdownMusic = new Audio("assets/music/countdown.mp3");
const finaleMusic = new Audio("assets/music/finale.mp3");

const allMusic = [
    homeMusic,
    countdownMusic,
    finaleMusic
];

allMusic.forEach(music => {
    music.loop = true;
    music.volume = 0.65;
});

function playMusic(selectedMusic) {

    // Stop all other tracks
    allMusic.forEach(music => {
        if (music !== selectedMusic) {
            music.pause();
            music.currentTime = 0;
        }
    });

    // Restart selected track
    selectedMusic.pause();
    selectedMusic.currentTime = 0;

    return selectedMusic.play();
}


const targetDate = new Date("2027-01-01T00:00:00+05:30").getTime();

let countdownInterval;
let finaleStarted = false;
let previewActive = false;


// LOCAL DEVELOPER MODE
const isLocalPreview =
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";


// SCREEN TRANSITIONS
function showScreen(screen) {

    homeScreen.classList.remove("active");
    countdownScreen.classList.remove("active");
    finaleScreen.classList.remove("active");

    screen.classList.add("active");
}


// ===================================
// HOMEPAGE FIREWORKS + MUSIC
// ===================================

let homepageMusicStarted = false;

// Start music on the first tap or click
window.addEventListener("click", function(event) {

    if (!homeScreen.classList.contains("active")) return;

    if (!homepageMusicStarted) {

        homepageMusicStarted = true;

        playMusic(homeMusic).then(() => {
            console.log("Homepage music started!");
        }).catch(error => {
            console.error("Homepage music failed:", error);
            homepageMusicStarted = false;
        });

    }

}, true);


// Fireworks on homepage
window.addEventListener("pointerdown", function(event) {

    if (!homeScreen.classList.contains("active")) return;
    if (event.target.closest("button")) return;

    if (window.launchFirework) {
        window.launchFirework(event.clientX, event.clientY);
    }

}, true);

// ===================================
// ENTER COUNTDOWN
// ===================================

enterButton.addEventListener("click", function() {

    playMusic(countdownMusic);

    showScreen(countdownScreen);
    updateCountdown();

});

// ===================================
// BACK TO HOMEPAGE
// ===================================

backButton.addEventListener("click", function() {

    showScreen(homeScreen);

    playMusic(homeMusic);

    homepageMusicStarted = true;

});


// COUNTDOWN
function updateCountdown() {

    const distance = targetDate - Date.now();

    if (distance <= 0) {

        document.getElementById("days").textContent = "00";
        document.getElementById("hours").textContent = "00";
        document.getElementById("minutes").textContent = "00";
        document.getElementById("seconds").textContent = "00";

        startMidnight();
        return;
    }

    const days = Math.floor(distance / 86400000);
    const hours = Math.floor((distance / 3600000) % 24);
    const minutes = Math.floor((distance / 60000) % 60);
    const seconds = Math.floor((distance / 1000) % 60);

    document.getElementById("days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}


// START FINALE
// ===================================
// START FINALE
// ===================================

function launchFinale() {

    playMusic(finaleMusic);

    showScreen(finaleScreen);

    if (window.startGrandFinale) {
        window.startGrandFinale();
    }

}


// REAL MIDNIGHT
function startMidnight() {

    if (finaleStarted) return;

    finaleStarted = true;
    previewActive = false;

    clearInterval(countdownInterval);

    launchFinale();
}


// DEVELOPER PREVIEW
function previewFinale() {

    if (!isLocalPreview || finaleStarted || previewActive) return;

    previewActive = true;

    launchFinale();

    console.log("Developer preview activated.");
}


// EXIT DEVELOPER PREVIEW
function exitPreview() {

    if (!previewActive) return;

    previewActive = false;

    // Stop automatic fireworks
    if (window.stopGrandFinale) {
        window.stopGrandFinale();
    }

    // Return to countdown
    showScreen(countdownScreen);

    updateCountdown();

    console.log("Developer preview closed.");
}


// KEYBOARD SHORTCUTS
window.addEventListener("keydown", function(event) {

    // Ctrl + Shift + P = Preview finale
    if (
        isLocalPreview &&
        event.ctrlKey &&
        event.shiftKey &&
        event.key.toLowerCase() === "p"
    ) {

        event.preventDefault();
        previewFinale();
    }

    // Escape = Exit preview
    if (event.key === "Escape") {

        exitPreview();
    }

});


// INITIALISE
homeScreen.classList.add("active");

updateCountdown();

countdownInterval = setInterval(updateCountdown, 1000);
// ===================================
// SECRET PERSONALIZED MESSAGE
// ===================================

const secretTrigger = document.getElementById("secretStarTrigger");
const secretScreen = document.getElementById("secretMessageScreen");
const secretEnvelope = document.getElementById("secretEnvelope");
const openLetterBtn = document.getElementById("openSecretLetter");
const personalLetter = document.getElementById("personalLetter");
const closeSecretBtn = document.getElementById("closeSecretMessage");

// Open secret screen
secretTrigger.addEventListener("click", () => {
    secretScreen.classList.add("active");
});

// Open envelope and reveal letter
openLetterBtn.addEventListener("click", () => {

    secretEnvelope.classList.add("opened");

    openLetterBtn.style.opacity = "0";
    openLetterBtn.style.pointerEvents = "none";

    setTimeout(() => {
        personalLetter.classList.add("visible");
    }, 700);

});

// Close secret screen
closeSecretBtn.addEventListener("click", () => {

    secretScreen.classList.remove("active");

    setTimeout(() => {
        secretEnvelope.classList.remove("opened");
        personalLetter.classList.remove("visible");

        openLetterBtn.style.opacity = "1";
        openLetterBtn.style.pointerEvents = "auto";

    }, 500);

});