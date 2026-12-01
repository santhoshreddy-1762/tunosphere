
function filterMood(selectedMood) {

    console.log("Button clicked:", selectedMood);

    const moodName = selectedMood.trim().toLowerCase();

    let result;

    if (moodName === "all") {
        result = songs;
    } else {
        result = songs.filter(function(song) {
            return String(song.mood).trim().toLowerCase() === moodName;
        });
    }

    console.log("Matching songs:", result);

    displaySongs(result);
}
