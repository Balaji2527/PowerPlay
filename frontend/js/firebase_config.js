// Initialize Firebase
let auth;
let db;

async function initFirebase() {
    try {
        const response = await fetch('/api/config/firebase');
        const firebaseConfig = await response.json();

        firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();

        // Auth State Observer
        auth.onAuthStateChanged((user) => {
            if (user) {
                console.log("User signed in:", user.email);
                if (typeof updateNav === 'function') updateNav(user);
            } else {
                console.log("User signed out");
            }
        });
    } catch (error) {
        console.error("Failed to load Firebase config:", error);
    }
}

// Call Init
initFirebase();

async function googleLogin() {
    if (!auth) {
        console.error("Firebase not initialized yet");
        return;
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    try {
        const result = await auth.signInWithPopup(provider);
        console.log("Details:", result.user);
        window.location.href = "/index.html";
    } catch (error) {
        console.error("Login failed:", error);
        alert("Login failed: " + error.message);
    }
}

function logout() {
    if (auth) {
        auth.signOut().then(() => {
            window.location.href = "/login.html";
        });
    }
}
