
const audio = document.getElementById("audio");

let currentSongIndex = -1;

// Play selected song
function playSong(id) {
    const index = songs.findIndex(song => song.id === id);

    if (index === -1) return;

    currentSongIndex = index;

    const song = songs[currentSongIndex];

    audio.src = song.file;

    document.getElementById("currentTitle").textContent = song.title;
    document.getElementById("currentArtist").textContent = song.artist;

    audio.play()
        .then(() => {
            document.getElementById("playButton").textContent = "⏸";
        })
        .catch(() => {
            alert("Unable to play this song. Please check the MP3 file.");
        });

    saveRecentlyPlayed(song);
}

// Play or pause
function togglePlay() {
    if (currentSongIndex === -1) {
        alert("Please select a song first.");
        return;
    }

    if (audio.paused) {
        audio.play().catch(() => {
            alert("Unable to play this song.");
        });
    } else {
        audio.pause();
    }
}

// Next song
function nextSong() {
    if (currentSongIndex === -1) {
        playSong(songs[0].id);
        return;
    }

    currentSongIndex++;

    if (currentSongIndex >= songs.length) {
        currentSongIndex = 0;
    }

    playSong(songs[currentSongIndex].id);
}

// Previous song
function previousSong() {
    if (currentSongIndex === -1) {
        playSong(songs[0].id);
        return;
    }

    currentSongIndex--;

    if (currentSongIndex < 0) {
        currentSongIndex = songs.length - 1;
    }

    playSong(songs[currentSongIndex].id);
}

// Music progress
audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        document.getElementById("progress").value =
            (audio.currentTime / audio.duration) * 100;
    }
});

// Seek music
document.getElementById("progress").addEventListener("input", function () {
    if (audio.duration) {
        audio.currentTime = (this.value / 100) * audio.duration;
    }
});

// Play button updates
audio.addEventListener("pause", () => {
    document.getElementById("playButton").textContent = "▶";
});

audio.addEventListener("play", () => {
    document.getElementById("playButton").textContent = "⏸";
});

// Automatically play next song
audio.addEventListener("ended", nextSong);

// Volume control
document.getElementById("volume").addEventListener("input", function () {
    audio.volume = Number(this.value);
});

// Save recently played songs
function saveRecentlyPlayed(song) {
    let recentSongs = [];

    try {
        recentSongs = JSON.parse(localStorage.getItem("recentlyPlayed")) || [];
    } catch {
        recentSongs = [];
    }

    recentSongs = recentSongs.filter(item => item.id !== song.id);

    recentSongs.unshift(song);

    recentSongs = recentSongs.slice(0, 10);

    localStorage.setItem("recentlyPlayed", JSON.stringify(recentSongs));
}
