const signupForm =
    document.getElementById("signupForm");

const signupButton =
    document.getElementById("signupBtn");

const signinButton =
    document.getElementById("signinBtn");


/* ==========================================
   SIGN UP
========================================== */

signupForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const firstName =
            document
                .getElementById("firstname")
                .value
                .trim();


        const lastName =
            document
                .getElementById("surname")
                .value
                .trim();


        const email =
            document
                .getElementById("Email")
                .value
                .trim();


        const phone =
            document
                .getElementById("phone")
                .value
                .trim();


        const username =
            document
                .getElementById("username")
                .value
                .trim();


        const password =
            document
                .getElementById("Password")
                .value;


        const confirmPassword =
            document
                .getElementById("conPassword")
                .value;


        /* ==========================================
           CHECK EMPTY FIELDS
        ========================================== */

        if (
            !firstName ||
            !lastName ||
            !email ||
            !phone ||
            !username ||
            !password ||
            !confirmPassword
        ) {

            alert(
                "Please complete all fields."
            );

            return;
        }


        /* ==========================================
           PASSWORD LENGTH
        ========================================== */

        if (password.length < 8) {

            alert(
                "Password must be at least 8 characters long."
            );

            return;
        }


        /* ==========================================
           CONFIRM PASSWORD
        ========================================== */

        if (password !== confirmPassword) {

            alert(
                "Passwords do not match."
            );

            return;
        }


        /* ==========================================
           PHONE NUMBER
        ========================================== */

        if (!/^27[0-9]{9}$/.test(phone)) {

            alert(
                "Please enter your South African phone number in this format:\n\n27681234567"
            );

            return;
        }


        signupButton.disabled = true;

        signupButton.textContent =
            "Creating Account...";


        try {

            const response =
                await fetch(
                    "/api/register",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            firstName:
                                firstName,

                            lastName:
                                lastName,

                            email:
                                email,

                            phone:
                                phone,

                            username:
                                username,

                            password:
                                password

                        })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                alert(
                    data.error ||
                    "Registration failed."
                );

                return;
            }


            alert(
                "Account created successfully!"
            );


            window.location.href =
                "../sign_in/signin.html";


        } catch (error) {

            console.error(
                "Registration error:",
                error
            );

            alert(
                "Could not connect to the server."
            );


        } finally {

            signupButton.disabled = false;

            signupButton.textContent =
                "Sign Up";

        }

    }
);


/* ==========================================
   SIGN IN
========================================== */

signinButton.addEventListener(
    "click",
    function () {

        window.location.href =
            "../sign_in/signin.html";

    }
);