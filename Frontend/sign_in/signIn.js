const signInForm =
    document.getElementById("signInForm");

const signInButton =
    document.getElementById("signInBtn");

const signUpButton =
    document.getElementById("signUptn");

const passwordResetButton =
    document.getElementById("passwordresetbtn");


/* ==========================================
   SIGN IN
========================================== */

signInForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const email =
            document
                .getElementById("emailInput")
                .value
                .trim();

        const password =
            document
                .getElementById("passwordInput")
                .value;


        if (!email || !password) {

            alert(
                "Please enter your email and password."
            );

            return;
        }


        signInButton.disabled = true;

        signInButton.textContent =
            "Signing In...";


        try {

            const response =
                await fetch(
                    "/api/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            email: email,
                            password: password
                        })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                alert(
                    data.error ||
                    "Login failed."
                );

                return;
            }


            console.log(
                "Logged in user:",
                data.user
            );


            localStorage.setItem(
                "currentUser",
                JSON.stringify(data.user)
            );


            alert(
                `Welcome back, ${
                    data.user.username ||
                    data.user.firstname
                }!`
            );


            window.location.href =
                "../home.html";


        } catch (error) {

            console.error(
                "Login request failed:",
                error
            );

            alert(
                "Could not connect to the server."
            );


        } finally {

            signInButton.disabled = false;

            signInButton.textContent =
                "Sign In";

        }

    }
);


/* ==========================================
   SIGN UP
========================================== */

signUpButton.addEventListener(
    "click",
    function () {

        window.location.href =
            "signup.html";

    }
);


/* ==========================================
   FORGOT PASSWORD
========================================== */

passwordResetButton.addEventListener(
    "click",
    function () {

        window.location.href =
            "reset-password.html";

    }
);