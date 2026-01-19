// Stopwatch core state
let timerInterval = null;   
let startTime = 0;          
let elapsedBefore = 0;      
let isRunning = false;      

// DOM elements
const timerEl = document.getElementById("timer");         
const statusText = document.getElementById("status-text"); 

const btnGo = document.getElementById("box-go");        
const btnStop = document.getElementById("box-stop");    
const btnBack = document.getElementById("box-back");    

// Render elapsed time in HH:MM:SS format
function renderTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    // Display formatted time
    timerEl.innerText =
        `${String(hours).padStart(2, '0')}:` +
        `${String(minutes).padStart(2, '0')}:` +
        `${String(seconds).padStart(2, '0')}`;
}

// Start the stopwatch
function startTimer() {
    if (isRunning) return;

    isRunning = true;
    statusText.innerText = "Running";

    // Record start timestamp
    startTime = Date.now();

    // Update the display every 250ms
    timerInterval = setInterval(() => {
        const elapsed = Date.now() - startTime + elapsedBefore;
        renderTime(elapsed);
    }, 250);
}

// Stop the stopwatch
function stopTimer() {
    if (!isRunning) return;

    isRunning = false;
    statusText.innerText = "Stopped";

    clearInterval(timerInterval);

    // Save elapsed time for resuming later
    elapsedBefore += Date.now() - startTime;
}

// Reset the stopwatch
function resetTimer() {
    isRunning = false;
    clearInterval(timerInterval);

    // Reset elapsed time and display
    elapsedBefore = 0;
    statusText.innerText = "Reset";
    renderTime(0);
}

// Button events
btnGo.addEventListener("click", startTimer);
btnStop.addEventListener("click", stopTimer);
btnBack.addEventListener("click", resetTimer);

// Initialize display at 00:00:00
renderTime(0);
