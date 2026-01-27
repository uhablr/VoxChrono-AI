// Stopwatch Core State
let timerInterval = null;
let startTime = 0;
let elapsedBefore = 0;
let isRunning = false;
window.lastBeepedSecond = -1;

// Audio Context for programmatic digital feedback
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// DOM Elements
const timerEl = document.getElementById("timer");
const statusText = document.getElementById("status-text");
const statusDot = document.getElementById("status-dot");
const ring = document.getElementById("ring");
const activateBtn = document.getElementById("activate-btn");

const btnGo = document.getElementById("box-go");
const btnStop = document.getElementById("box-stop");
const btnBack = document.getElementById("box-back");

// Generates digital feedback sounds (Tick/Action)
function playDigitalSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    // Frequency: 1000Hz for clock ticks, 1400Hz for button actions
    oscillator.frequency.setValueAtTime(type === 'tick' ? 1000 : 1400, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.02, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.1);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
}

// Initializes Voice Control System with UX-friendly delays
async function initVoiceSystem() {
    if (audioCtx.state === 'suspended') await audioCtx.resume();

    activateBtn.disabled = true;
    statusText.innerText = "Connecting...";

    // Clear any previous error states
    statusDot.style.background = "";
    statusDot.style.boxShadow = "";
    statusDot.className = "dot";

    // Visual simulation of system initialization
    setTimeout(async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            statusText.innerText = "Microphone Ready!";

            setTimeout(() => {
                activateBtn.style.opacity = "0";
                activateBtn.style.transition = "opacity 0.5s ease";

                setTimeout(() => {
                    activateBtn.style.display = "none";
                    statusText.innerText = "System Active";
                    statusDot.className = "dot dot-reset";
                    playDigitalSound('action'); // Confirmation chime
                }, 500);
            }, 1200);

        } catch (e) {
            statusText.innerText = "Mic Error";
            statusDot.style.background = "#ff4d4d";
            activateBtn.disabled = false;
        }
    }, 1200);
}

// Renders elapsed time and manages synchronized ticking audio
function renderTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    // Standardized HH:MM:SS format
    timerEl.innerText = [hours, minutes, seconds]
        .map(unit => String(unit).padStart(2, '0'))
        .join(':');

    // Trigger audio tick only once per second change
    if (isRunning && seconds !== window.lastBeepedSecond) {
        playDigitalSound('tick');
        window.lastBeepedSecond = seconds;
    }
}

// Global UI state management for visuals and animations
function updateUI(state) {
    // Reset active highlights
    [btnGo, btnStop, btnBack].forEach(btn => {
        btn.classList.remove("highlight-go", "highlight-stop", "highlight-back");
    });

    // Clear dynamic inline styles
    statusDot.style.background = "";
    statusDot.style.boxShadow = "";

    if (state === "running") {
        statusText.innerText = "Running";
        statusDot.className = "dot dot-running";
        btnGo.classList.add("highlight-go");

        ring.style.border = "2px solid rgba(255, 255, 255, 0.08)";
        ring.style.borderTopColor = "var(--success)";
        ring.style.animation = "rotate 10s linear infinite";
        document.body.style.boxShadow = "inset 0 0 12px rgba(0,255,136,0.2)";
    }
    else if (state === "stopped") {
        statusText.innerText = "Stopped";
        statusDot.className = "dot dot-paused";
        btnStop.classList.add("highlight-stop");

        ring.style.border = "2px solid var(--danger)";
        ring.style.animation = "none";
        document.body.style.boxShadow = "inset 0 0 12px rgba(255,77,77,0.2)";
    }
    else if (state === "reset") {
        statusText.innerText = "Standby";
        statusDot.className = "dot dot-reset";
        btnBack.classList.add("highlight-back");

        ring.style.border = "2px solid var(--accent)";
        ring.style.animation = "none";
        document.body.style.boxShadow = "inset 0 0 12px rgba(0,210,255,0.15)";
    }
    else if (state === "initial") {
        statusText.innerText = "Standby";
        statusDot.className = "dot";

        ring.style.border = "2px solid rgba(255, 255, 255, 0.08)";
        ring.style.borderTopColor = "var(--accent)";
        ring.style.animation = "none";
        document.body.style.boxShadow = "none";
    }
}

// Control Logic Functions
function startTimer() {
    if (isRunning) return;
    isRunning = true;
    startTime = Date.now();
    updateUI("running");
    playDigitalSound('action');

    timerInterval = setInterval(() => {
        const elapsed = Date.now() - startTime + elapsedBefore;
        renderTime(elapsed);
    }, 100);
}

function stopTimer() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(timerInterval);
    elapsedBefore += Date.now() - startTime;
    updateUI("stopped");
    playDigitalSound('action');
}

function resetTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    elapsedBefore = 0;
    window.lastBeepedSecond = -1;
    renderTime(0);
    updateUI("reset");
    playDigitalSound('action');
}

// Event Listeners
btnGo.addEventListener("click", startTimer);
btnStop.addEventListener("click", stopTimer);
btnBack.addEventListener("click", resetTimer);
activateBtn.addEventListener("click", initVoiceSystem);

// App Bootstrapping
renderTime(0);
updateUI("initial");