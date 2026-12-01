
let musicTimerSeconds = 0;
let musicTimerInterval = null;

function updateMusicTimerDisplay() {

    const minutes = Math.floor(musicTimerSeconds / 60);
    const seconds = musicTimerSeconds % 60;

    document.getElementById("musicTimerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// Start music timer
function startMusicTimer() {

    if (musicTimerInterval !== null) {
        return;
    }

    if (musicTimerSeconds <= 0) {

        const selectedTime =
            document.getElementById("musicTime").value;

        musicTimerSeconds = Number(selectedTime);

    }

    document.getElementById("musicTimerMessage").textContent =
        "🎵 Music timer is running!";

    updateMusicTimerDisplay();

    musicTimerInterval = setInterval(() => {

        musicTimerSeconds--;

        updateMusicTimerDisplay();

        if (musicTimerSeconds <= 0) {

            clearInterval(musicTimerInterval);
            musicTimerInterval = null;

            // Stop music automatically
            const audio = document.getElementById("audio");

            if (audio) {
                audio.pause();
                audio.currentTime = 0;
            }

            document.getElementById("musicTimerMessage").textContent =
                "⏰ Time is up! Music stopped.";

            alert("Your music timer has finished!");

        }

    }, 1000);
}

// Pause timer
function pauseMusicTimer() {

    clearInterval(musicTimerInterval);
    musicTimerInterval = null;

    document.getElementById("musicTimerMessage").textContent =
        "Timer paused.";
}

// Reset timer
function resetMusicTimer() {

    clearInterval(musicTimerInterval);
    musicTimerInterval = null;

    musicTimerSeconds = 0;

    updateMusicTimerDisplay();

    document.getElementById("musicTimerMessage").textContent =
        "Timer reset. Select a new duration.";
}

// Initialize timer
document.addEventListener("DOMContentLoaded", () => {
    updateMusicTimerDisplay();
});
