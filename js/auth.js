
// Check Supabase login status
async function checkLoginStatus() {
    const supabase = window.supabaseClient;

    if (!supabase) {
        alert("Supabase connection not found. Please check js/supabase.js");
        return;
    }

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        window.location.replace("login.html");
        return;
    }

    const loggedInUser = data.user;

    // Get user's name from Supabase metadata
    const userName =
        loggedInUser.user_metadata?.full_name ||
        loggedInUser.email;

    // Display logged-in user's name
    const heading = document.querySelector(".topbar h2");

    if (heading) {
        heading.textContent = "Welcome, " + userName + " 🎧";
    }

    // Update profile section
    const profile = document.querySelector(".profile");

    if (profile) {
        profile.innerHTML = `
            <span>${userName}</span>
            |
            <button onclick="logout()">Logout</button>
        `;
    }
}

// Logout function
async function logout() {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) {
        return;
    }

    const { error } = await window.supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    alert("Logged out successfully!");

    window.location.replace("login.html");
}

// Run login check
checkLoginStatus();
