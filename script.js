// Stopwatch core state
let timerInterval = null;
let startTime = 0;
let elapsedBefore = 0;
let isRunning = false;

// DOM elements
const timerEl = document.getElementById("timer");
const statusText = document.getElementById("status-text");
const statusDot = document.getElementById("status-dot");
const ring = document.getElementById("ring");

const btnGo = document.getElementById("box-go");
const btnStop = document.getElementById("box-stop");
const btnBack = document.getElementById("box-back");

// Render elapsed time in HH:MM:SS
function renderTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    timerEl.innerText =
        `${String(hours).padStart(2, '0')}:` +
        `${String(minutes).padStart(2, '0')}:` +
        `${String(seconds).padStart(2, '0')}`;
}

// Update UI: border colors and rotation
function updateUI(state) {
    // Reset highlights
    btnGo.className = "cmd-box";
    btnStop.className = "cmd-box";

    if (state === "running") {
        statusText.innerText = "Running";
        statusDot.className = "dot dot-running";

        // Only top border rotates green
        ring.style.border = "2px solid rgba(255,255,255,0.05)"; 
        ring.style.borderTopColor = "var(--success)";            
        ring.style.animation = "rotate 10s linear infinite";

        btnGo.classList.add("highlight-go");
        document.body.style.boxShadow = "inset 0 0 12px rgba(0,255,136,0.2)";
    }

    if (state === "stopped") {
        statusText.innerText = "Stopped";
        statusDot.className = "dot dot-paused";

        // Full red border, stop rotation
        ring.style.border = "2px solid var(--danger)";
        ring.style.animation = "none";

        btnStop.classList.add("highlight-stop");
        document.body.style.boxShadow = "inset 0 0 12px rgba(255,77,77,0.2)";
    }

    if (state === "reset") {
        statusText.innerText = "Standby";
        statusDot.className = "dot dot-reset";

        // Full blue border, stop rotation
        ring.style.border = "2px solid var(--accent)";
        ring.style.borderTopColor = "var(--accent)";
        ring.style.animation = "none";

        document.body.style.boxShadow = "inset 0 0 12px rgba(0,210,255,0.15)";
    }
}

// Start stopwatch
function startTimer() {
    if (isRunning) return;

    isRunning = true;
    startTime = Date.now();
    updateUI("running");

    timerInterval = setInterval(() => {
        const elapsed = Date.now() - startTime + elapsedBefore;
        renderTime(elapsed);
    }, 250);
}

// Stop stopwatch
function stopTimer() {
    if (!isRunning) return;

    isRunning = false;
    clearInterval(timerInterval);
    elapsedBefore += Date.now() - startTime;
    updateUI("stopped");
}

// Reset stopwatch
function resetTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    elapsedBefore = 0;
    renderTime(0);
    updateUI("reset");
}

// Button events
btnGo.addEventListener("click", startTimer);
btnStop.addEventListener("click", stopTimer);
btnBack.addEventListener("click", resetTimer);

// Initialize display and UI
renderTime(0);
updateUI("initial"); 
