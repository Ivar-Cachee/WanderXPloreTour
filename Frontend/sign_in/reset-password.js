const phoneStep =
    document.getElementById("phoneStep");

const codeStep =
    document.getElementById("codeStep");

const passwordStep =
    document.getElementById("passwordStep");


const resetPhone =
    document.getElementById("resetPhone");

const resetCode =
    document.getElementById("resetCode");

const newPassword =
    document.getElementById("newPassword");

const confirmNewPassword =
    document.getElementById("confirmNewPassword");


const sendCodeButton =
    document.getElementById("sendCodeBtn");

const verifyCodeButton =
    document.getElementById("verifyCodeBtn");

const resetPasswordButton =
    document.getElementById("resetPasswordBtn");

const backToLoginButton =
    document.getElementById("backToLoginBtn");


let userPhone = "";


/* ==========================================
   STEP 1
   SEND SMS OTP
========================================== */

sendCodeButton.addEventListener(
    "click",
    async function () {

        userPhone =
            resetPhone.value.trim();


        if (!userPhone) {

            alert(
                "Please enter your phone number."
            );

            return;
        }


        if (!/^27[0-9]{9}$/.test(userPhone)) {

            alert(
                "Please enter your South African phone number in this format:\n\n27681234567"
            );

            return;
        }


        sendCodeButton.disabled = true;

        sendCodeButton.textContent =
            "Sending SMS...";


        try {

            const response =
                await fetch(
                    "/api/forgot-password",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            phone: userPhone
                        })
                    }
                );


            const data =
                await response.json();


            console.log(
                "Forgot password response:",
                data
            );


            if (!response.ok) {

                alert(
                    data.error ||
                    "Could not send SMS code."
                );

                return;
            }


            /*
                SMS was successfully sent.
                Move to Step 2.
            */

            phoneStep.classList.add(
                "hidden"
            );

            codeStep.classList.remove(
                "hidden"
            );


            resetCode.focus();


        } catch (error) {

            console.error(
                "Send SMS error:",
                error
            );

            alert(
                "The SMS was sent, but the page could not process the server response."
            );


        } finally {

            sendCodeButton.disabled = false;

            sendCodeButton.textContent =
                "Send SMS Code";

        }

    }
);


/* ==========================================
   STEP 2
   VERIFY SMS OTP
========================================== */

verifyCodeButton.addEventListener(
    "click",
    async function () {

        const code =
            resetCode.value.trim();


        if (!code) {

            alert(
                "Please enter the SMS verification code."
            );

            return;
        }


        if (!/^[0-9]{6}$/.test(code)) {

            alert(
                "The verification code must contain 6 digits."
            );

            return;
        }


        verifyCodeButton.disabled = true;

        verifyCodeButton.textContent =
            "Verifying...";


        try {

            const response =
                await fetch(
                    "/api/verify-reset-code",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            phone:
                                userPhone,

                            code:
                                code

                        })
                    }
                );


            const data =
                await response.json();


            console.log(
                "Verify code response:",
                data
            );


            if (!response.ok) {

                alert(
                    data.error ||
                    "Verification failed."
                );

                return;
            }


            /*
                OTP is correct.
                Move to Step 3.
            */

            codeStep.classList.add(
                "hidden"
            );

            passwordStep.classList.remove(
                "hidden"
            );


            newPassword.focus();


        } catch (error) {

            console.error(
                "Verification error:",
                error
            );

            alert(
                "Could not connect to the server."
            );


        } finally {

            verifyCodeButton.disabled = false;

            verifyCodeButton.textContent =
                "Verify SMS Code";

        }

    }
);


/* ==========================================
   STEP 3
   RESET PASSWORD
========================================== */

resetPasswordButton.addEventListener(
    "click",
    async function () {

        const password =
            newPassword.value;


        const confirmPassword =
            confirmNewPassword.value;


        if (!password || !confirmPassword) {

            alert(
                "Please enter and confirm your new password."
            );

            return;
        }


        if (password.length < 8) {

            alert(
                "Password must be at least 8 characters long."
            );

            return;
        }


        if (password !== confirmPassword) {

            alert(
                "Passwords do not match."
            );

            return;
        }


        resetPasswordButton.disabled = true;

        resetPasswordButton.textContent =
            "Resetting Password...";


        try {

            const response =
                await fetch(
                    "/api/reset-password",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            phone:
                                userPhone,

                            newPassword:
                                password

                        })
                    }
                );


            const data =
                await response.json();


            console.log(
                "Reset password response:",
                data
            );


            if (!response.ok) {

                alert(
                    data.error ||
                    "Password reset failed."
                );

                return;
            }


            alert(
                "Password reset successfully! You can now sign in."
            );


            window.location.href =
                "signin.html";


        } catch (error) {

            console.error(
                "Reset password error:",
                error
            );

            alert(
                "Could not connect to the server."
            );


        } finally {

            resetPasswordButton.disabled = false;

            resetPasswordButton.textContent =
                "Reset Password";

        }

    }
);


/* ==========================================
   BACK TO SIGN IN
========================================== */

backToLoginButton.addEventListener(
    "click",
    function () {

        window.location.href =
            "signin.html";

    }
);
