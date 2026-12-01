
// ======================================
// TUNESPHERE - SUPABASE MUSIC APPLICATION
// ======================================

let songs = [];
let favoriteIds = [];
let playlists = [];
let currentUser = null;


// ======================================
// SONG LYRICS
// ======================================

const songLyrics = {

    3: `అంతన్నా నుండి బోలికెత్తే
నాను తట్టరాదు అన్నవా
ఈ లవ్ అనేసిన బుబుల్ గం-మా
ఇల్లు కన్నులందంటే విశ్వం నమ్మా
ముందు నుండి అందరన్నా మాచా గాని
మళ్ళీ అందరన్నా అమో
ఇది చెప్పినందా ఏం అమో
ప్రమయనపోతే నమ్ము నమ్మా
ఎక్కడ నాయా నన్ను హస్పతి
అనిసన్నా నమ్మి బలలు దాచితే
అందరూ మదులే ఇంతకంటే ఏమా
విలపడం దొరయము నమ్మి దరగిననే
బుబ్బమ్ము బుబ్బమ్ము
నమ్ము సుట్టుకుంటే
జిందగినెమ్ము అడ్డపై
జెండా కట్టుకుంటే
బుబ్బమ్ము బుబ్బమ్ము
నమ్ము సుట్టుకుంటే
జిందగినెమ్ము అడ్డపై
జెండా కట్టుకుంటే
మళ్ళీ నాలో అడ్డపైన లాగ
మోసగున్న గాని అమో
తన దండగన జిందగే నమ్మా
దీపు దిరిగినంటే సింగ-మా`
};


// ======================================
// GET SUPABASE CLIENT
// ======================================

function getSupabase() {
    if (!window.supabaseClient) {
        throw new Error("Supabase client is not initialized.");
    }

    return window.supabaseClient;
}


// ======================================
// LOAD LOGGED-IN USER
// ======================================

async function loadCurrentUser() {

    const supabase = getSupabase();

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        currentUser = null;
        return false;
    }

    currentUser = data.user;

    return true;
}


// ======================================
// LOAD SONGS FROM SUPABASE
// ======================================

async function loadSongs() {

    const supabase = getSupabase();

    const { data, error } = await supabase
        .from("songs")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Songs loading error:", error);
        alert("Unable to load songs: " + error.message);
        return;
    }

    songs = data.map(song => ({
        id: song.id,
        title: song.title,
        artist: song.artist,
        mood: song.mood,
        language: song.language,
        file: song.file_path,
        image: song.image_path
    }));

    displaySongs();
}


// ======================================
// LOAD USER FAVORITES
// ======================================

async function loadFavorites() {

    if (!currentUser) return;

    const supabase = getSupabase();

    const { data, error } = await supabase
        .from("favorites")
        .select("song_id")
        .eq("user_id", currentUser.id);

    if (error) {
        console.error("Favorites loading error:", error);
        return;
    }

    favoriteIds = data.map(item => item.song_id);

    displaySongs();
    displayFavorites();
}


// ======================================
// LOAD USER PLAYLISTS
// ======================================

async function loadPlaylists() {

    if (!currentUser) return;

    const supabase = getSupabase();

    const { data, error } = await supabase
        .from("playlists")
        .select("id, name, created_at")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Playlists loading error:", error);
        return;
    }

    playlists = data || [];

    // Load songs belonging to each playlist
    if (playlists.length > 0) {

        const playlistIds = playlists.map(item => item.id);

        const { data: songData, error: songError } = await supabase
            .from("playlist_songs")
            .select("playlist_id, song_id")
            .in("playlist_id", playlistIds);

        if (songError) {
            console.error("Playlist songs loading error:", songError);
            return;
        }

        playlists = playlists.map(playlist => ({
            ...playlist,
            songs: (songData || [])
                .filter(item => item.playlist_id === playlist.id)
                .map(item => item.song_id)
        }));

    } else {
        playlists = [];
    }

    displayPlaylists();
}


// ======================================
// SONG POSTER IMAGE
// ======================================

function createSongImage(song) {

    const image = document.createElement("img");

    image.src = song.image || "assets/images/default-cover.jpg";
    image.alt = song.title + " cover";
    image.className = "song-image";
    image.loading = "lazy";

    image.addEventListener("error", () => {
        image.style.display = "none";
    }, { once: true });

    return image;
}


// ======================================
// LYRICS POPUP
// ======================================

function createLyricsPopup() {

    if (document.getElementById("lyrics-popup")) return;

    const popup = document.createElement("div");
    popup.id = "lyrics-popup";

    popup.innerHTML = `
        <div class="lyrics-box">
            <button id="close-lyrics">✖</button>
            <h2 id="lyrics-title">Song Lyrics</h2>
            <p id="lyrics-artist"></p>
            <pre id="lyrics-content"></pre>
        </div>
    `;

    document.body.appendChild(popup);

    const style = document.createElement("style");

    style.textContent = `
        #lyrics-popup {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.85);
            z-index: 99999;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .lyrics-box {
            background: #181818;
            color: white;
            width: 100%;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            padding: 25px;
            border-radius: 15px;
            position: relative;
            text-align: center;
        }

        #close-lyrics {
            position: absolute;
            right: 15px;
            top: 15px;
            background: #e74c3c;
            color: white;
            border: none;
            padding: 8px 12px;
            border-radius: 50%;
            cursor: pointer;
        }

        #lyrics-title {
            margin-top: 25px;
            color: #1db954;
        }

        #lyrics-artist {
            color: #aaa;
        }

        #lyrics-content {
            white-space: pre-wrap;
            font-family: Arial, sans-serif;
            line-height: 1.8;
            font-size: 16px;
            margin-top: 20px;
        }

        .lyrics-button {
            background: #8b5cf6;
            color: white;
            border: none;
            padding: 8px 12px;
            margin: 5px;
            border-radius: 8px;
            cursor: pointer;
        }

        .lyrics-button:hover {
            background: #7c3aed;
        }
    `;

    document.head.appendChild(style);

    document.getElementById("close-lyrics").addEventListener("click", () => {
        popup.style.display = "none";
    });

    popup.addEventListener("click", event => {
        if (event.target === popup) {
            popup.style.display = "none";
        }
    });
}


// ======================================
// SHOW LYRICS
// ======================================

function showLyrics(song) {

    createLyricsPopup();

    document.getElementById("lyrics-title").textContent = song.title;
    document.getElementById("lyrics-artist").textContent = song.artist;

    const lyrics = songLyrics[song.id];

    document.getElementById("lyrics-content").textContent =
        lyrics || "Lyrics are not added for this song yet.";

    document.getElementById("lyrics-popup").style.display = "flex";
}


// ======================================
// CREATE LYRICS BUTTON
// ======================================

function createLyricsButton(song) {

    const button = document.createElement("button");

    button.textContent = "🎤 Lyrics";
    button.className = "lyrics-button";

    button.addEventListener("click", () => {
        showLyrics(song);
    });

    return button;
}


// ======================================
// RECORD LISTENING HISTORY
// ======================================

async function recordListeningHistory(songId) {

    if (!currentUser) return;

    const supabase = getSupabase();

    const { error } = await supabase
        .from("listening_history")
        .insert({
            user_id: currentUser.id,
            song_id: songId
        });

    if (error) {
        console.error("Listening history error:", error);
    }
}


// ======================================
// PLAY SONG
// ======================================

async function playSongFromApp(songId) {

    const song = songs.find(item => item.id === songId);

    if (!song) return;

    await recordListeningHistory(songId);

    if (typeof playSong === "function") {
        playSong(songId);
    } else {
        console.error("playSong() was not found in player.js");
    }
}


// ======================================
// DISPLAY SONGS
// ======================================

function displaySongs(songList = songs) {

    const container = document.getElementById("songContainer");

    if (!container) return;

    container.innerHTML = "";

    if (songList.length === 0) {
        container.textContent = "No songs found.";
        return;
    }

    songList.forEach(song => {

        const card = document.createElement("div");
        card.className = "song-card";

        const songImage = createSongImage(song);

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.artist;

        const details = document.createElement("p");
        details.textContent = song.mood + " | " + song.language;

        const playButton = document.createElement("button");
        playButton.textContent = "▶ Play";

        playButton.addEventListener("click", () => {
            playSongFromApp(song.id);
        });

        const favoriteButton = document.createElement("button");

        favoriteButton.textContent =
            favoriteIds.includes(song.id) ? "❤️" : "♡";

        favoriteButton.addEventListener("click", () => {
            toggleFavorite(song.id);
        });

        const playlistButton = document.createElement("button");
        playlistButton.textContent = "+ Playlist";

        playlistButton.addEventListener("click", () => {
            addToPlaylist(song.id);
        });

        const lyricsButton = createLyricsButton(song);

        card.append(
            songImage,
            title,
            artist,
            details,
            playButton,
            favoriteButton,
            playlistButton,
            lyricsButton
        );

        container.appendChild(card);
    });
}


// ======================================
// SEARCH SONGS
// ======================================

function searchSongs() {

    const input = document.getElementById("searchInput");

    if (!input) return;

    const searchText = input.value.trim().toLowerCase();

    const filteredSongs = songs.filter(song =>
        song.title.toLowerCase().includes(searchText) ||
        song.artist.toLowerCase().includes(searchText) ||
        song.mood.toLowerCase().includes(searchText) ||
        song.language.toLowerCase().includes(searchText)
    );

    displaySongs(filteredSongs);
}


// ======================================
// FILTER SONGS BY MOOD
// ======================================

function filterMood(mood) {

    if (mood === "All") {
        displaySongs();
        return;
    }

    const filteredSongs = songs.filter(song =>
        song.mood.toLowerCase() === mood.toLowerCase()
    );

    displaySongs(filteredSongs);
}


// ======================================
// ADD OR REMOVE FAVORITE
// ======================================

async function toggleFavorite(songId) {

    if (!currentUser) {
        alert("Please login to manage your favorites.");
        return;
    }

    const supabase = getSupabase();

    const alreadyFavorite = favoriteIds.includes(songId);

    if (alreadyFavorite) {

        const { error } = await supabase
            .from("favorites")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("song_id", songId);

        if (error) {
            alert("Unable to remove favorite: " + error.message);
            return;
        }

        favoriteIds = favoriteIds.filter(id => id !== songId);

    } else {

        const { error } = await supabase
            .from("favorites")
            .insert({
                user_id: currentUser.id,
                song_id: songId
            });

        if (error) {
            alert("Unable to add favorite: " + error.message);
            return;
        }

        favoriteIds.push(songId);
    }

    displaySongs();
    displayFavorites();
}


// ======================================
// DISPLAY FAVORITES
// ======================================

function displayFavorites() {

    const container = document.getElementById("favoriteContainer");

    if (!container) return;

    container.innerHTML = "";

    const favoriteSongs = songs.filter(song =>
        favoriteIds.includes(song.id)
    );

    if (favoriteSongs.length === 0) {
        container.textContent = "No favorite songs added yet.";
        return;
    }

    favoriteSongs.forEach(song => {

        const card = document.createElement("div");
        card.className = "song-card";

        const songImage = createSongImage(song);

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.artist;

        const playButton = document.createElement("button");
        playButton.textContent = "▶ Play";

        playButton.addEventListener("click", () => {
            playSongFromApp(song.id);
        });

        const lyricsButton = createLyricsButton(song);

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            toggleFavorite(song.id);
        });

        card.append(
            songImage,
            title,
            artist,
            playButton,
            lyricsButton,
            removeButton
        );

        container.appendChild(card);
    });
}


// ======================================
// CREATE PLAYLIST
// ======================================

async function createPlaylist() {

    if (!currentUser) {
        alert("Please login to create a playlist.");
        return;
    }

    const input = document.getElementById("playlistName");

    const name = input.value.trim();

    if (!name) {
        alert("Please enter a playlist name.");
        return;
    }

    const exists = playlists.some(playlist =>
        playlist.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("This playlist already exists.");
        return;
    }

    const supabase = getSupabase();

    const { error } = await supabase
        .from("playlists")
        .insert({
            user_id: currentUser.id,
            name: name
        });

    if (error) {
        alert("Playlist creation failed: " + error.message);
        return;
    }

    input.value = "";

    await loadPlaylists();

    alert("Playlist created successfully!");
}


// ======================================
// ADD SONG TO PLAYLIST
// ======================================

async function addToPlaylist(songId) {

    if (!currentUser) {
        alert("Please login to manage playlists.");
        return;
    }

    if (playlists.length === 0) {
        alert("Please create a playlist first.");
        return;
    }

    const playlistNames = playlists.map((playlist, index) =>
        `${index + 1}. ${playlist.name}`
    ).join("\n");

    const choice = prompt(
        "Select a playlist by number or name:\n\n" + playlistNames
    );

    if (choice === null || choice.trim() === "") return;

    const selectedNumber = Number(choice.trim());

    let selectedPlaylist;

    if (
        Number.isInteger(selectedNumber) &&
        selectedNumber >= 1 &&
        selectedNumber <= playlists.length
    ) {
        selectedPlaylist = playlists[selectedNumber - 1];
    } else {
        selectedPlaylist = playlists.find(playlist =>
            playlist.name.toLowerCase() === choice.trim().toLowerCase()
        );
    }

    if (!selectedPlaylist) {
        alert("Invalid playlist selection.");
        return;
    }

    if (selectedPlaylist.songs.includes(songId)) {
        alert("This song is already in the playlist.");
        return;
    }

    const supabase = getSupabase();

    const { error } = await supabase
        .from("playlist_songs")
        .insert({
            playlist_id: selectedPlaylist.id,
            song_id: songId
        });

    if (error) {
        alert("Unable to add song: " + error.message);
        return;
    }

    await loadPlaylists();

    alert(`Song added successfully to "${selectedPlaylist.name}"!`);
}


// ======================================
// DISPLAY PLAYLISTS
// ======================================

function displayPlaylists() {

    const container = document.getElementById("playlistContainer");

    if (!container) return;

    container.innerHTML = "";

    if (playlists.length === 0) {
        container.textContent = "No playlists created yet.";
        return;
    }

    playlists.forEach(playlist => {

        const card = document.createElement("div");
        card.className = "playlist-card";

        const title = document.createElement("h3");
        title.textContent = playlist.name;

        const count = document.createElement("p");
        count.textContent = playlist.songs.length + " songs";

        const viewButton = document.createElement("button");
        viewButton.textContent = "View Songs";

        viewButton.addEventListener("click", () => {
            viewPlaylist(playlist.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deletePlaylist(playlist.id);
        });

        card.append(title, count, viewButton, deleteButton);

        container.appendChild(card);
    });
}


// ======================================
// VIEW PLAYLIST SONGS
// ======================================

function viewPlaylist(playlistId) {

    const playlist = playlists.find(item => item.id === playlistId);

    if (!playlist) return;

    const playlistSongs = songs.filter(song =>
        playlist.songs.includes(song.id)
    );

    if (playlistSongs.length === 0) {
        alert("This playlist is empty.");
        return;
    }

    displaySongs(playlistSongs);

    const moodSection = document.getElementById("mood");

    if (moodSection) {
        moodSection.scrollIntoView({
            behavior: "smooth"
        });
    }
}


// ======================================
// DELETE PLAYLIST
// ======================================

async function deletePlaylist(playlistId) {

    if (!confirm("Are you sure you want to delete this playlist?")) {
        return;
    }

    const supabase = getSupabase();

    // Delete playlist songs first
    const { error: songsError } = await supabase
        .from("playlist_songs")
        .delete()
        .eq("playlist_id", playlistId);

    if (songsError) {
        alert("Unable to delete playlist songs: " + songsError.message);
        return;
    }

    // Delete playlist
    const { error } = await supabase
        .from("playlists")
        .delete()
        .eq("id", playlistId)
        .eq("user_id", currentUser.id);

    if (error) {
        alert("Unable to delete playlist: " + error.message);
        return;
    }

    await loadPlaylists();

    alert("Playlist deleted successfully!");
}


// ======================================
// INITIALIZE APPLICATION
// ======================================

async function initializeApp() {

    try {

        const loggedIn = await loadCurrentUser();

        if (!loggedIn) {
            return;
        }

        await loadSongs();

        await loadFavorites();

        await loadPlaylists();

    } catch (error) {

        console.error("Application initialization error:", error);

    }
}


// ======================================
// START APPLICATION
// ======================================

document.addEventListener("DOMContentLoaded", initializeApp);
