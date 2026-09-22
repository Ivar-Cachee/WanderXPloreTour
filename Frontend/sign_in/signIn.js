const signInForm = document.getElementById("signInForm");
const signInButton = document.getElementById("signInBtn");


signInForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    // -------------------------
    // GET FORM VALUES
    // -------------------------

    const email =
        document.getElementById("emailInput").value.trim();

    const password =
        document.getElementById("passwordInput").value;


    // -------------------------
    // BASIC VALIDATION
    // -------------------------

    if (!email || !password) {

        alert("Please enter your email and password.");

        return;
    }


    // Prevent double-clicking while request is running
    signInButton.disabled = true;
    signInButton.textContent = "Signing In...";


    try {

        // -------------------------
        // SEND LOGIN REQUEST
        // -------------------------

        const response = await fetch("/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });


        const data = await response.json();


        // -------------------------
        // HANDLE ERROR
        // -------------------------

        if (!response.ok) {

            alert(data.error || "Login failed.");

            return;
        }


        // -------------------------
        // LOGIN SUCCESSFUL
        // -------------------------

        console.log("Logged in user:", data.user);


        // Temporary storage for testing
        localStorage.setItem(
            "currentUser",
            JSON.stringify(data.user)
        );


        alert(
            `Welcome back, ${data.user.username}!`
        );


        // Go to home page
        window.location.href = "../home.html";


    } catch (error) {

        console.error("Login request failed:", error);

        alert("Could not connect to the server.");

    } finally {

        signInButton.disabled = false;
        signInButton.textContent = "Sign In";

    }

});