
// =========================================================
// WANDERXPLORE
// MAIN FRONTEND JAVASCRIPT
// =========================================================


// =========================================================
// GLOBAL STATE
// =========================================================

let hotels = [];

let activities = [];

let categories = [];

let tripCart = [];
let tripGuests = 2;
let appliedPromotion = null;


/*
=========================================================
MY TRIP STORAGE
=========================================================
*/

function getTripStorageKey() {

    if (!loggedInUser) {
        return null;
    }

    return `wanderxploreTrip_${loggedInUser.customerid}`;

}

function saveTripForUser() {

    const storageKey =
        getTripStorageKey();

    if (!storageKey) {
        return;
    }

    const tripData = {

        guests:
            tripGuests,

        items:
            tripCart

    };

    localStorage.setItem(
        storageKey,
        JSON.stringify(tripData)
    );

}
function loadTripForUser() {

    const storageKey =
        getTripStorageKey();

    if (!storageKey) {
        return;
    }

    const savedTrip =
        localStorage.getItem(
            storageKey
        );

    if (!savedTrip) {

        tripCart = [];
        tripGuests = 2;

        return;

    }

    try {

        const tripData =
            JSON.parse(
                savedTrip
            );

        tripCart =
            Array.isArray(
                tripData.items
            )
                ? tripData.items
                : [];

        tripGuests =
            Number(
                tripData.guests
            ) || 2;


        if (tripGuestsSelect) {

            tripGuestsSelect.value =
                String(tripGuests);

        }


        updateTripCount();

        renderTrip();

        updateTripSummary();

    } catch (error) {

        console.error(
            "Trip loading error:",
            error
        );

        tripCart = [];
        tripGuests = 2;

    }

}

let selectedActivity = null;

let showAllActivities = false;

let loggedInUser = null;


// =========================================================
// SESSION SETTINGS
// =========================================================

const SESSION_DURATION =
    30 * 60 * 1000;

let sessionTimer = null;


// =========================================================
// DOM ELEMENTS
// =========================================================

const activityGrid =
    document.getElementById("activityGrid");

const categoryGrid =
    document.getElementById("categoryGrid");

const hotelGrid =
    document.getElementById("hotelGrid");

const activityHeading =
    document.getElementById("activityHeading");

const searchCategory =
    document.getElementById("searchCategory");

const whereInput =
    document.getElementById("where");

const searchGuests =
    document.getElementById("searchGuests");

const searchButton =
    document.getElementById("search-btn");

const showAllButton =
    document.getElementById("show-all");

const viewAllCategoriesButton =
    document.getElementById(
        "view-all-categories"
    );


// =========================================================
// CART ELEMENTS
// =========================================================

const tripButton =
    document.getElementById("trip-btn");

const tripCount =
    document.getElementById("trip-count");

const tripGuestsSelect =
    document.getElementById("trip-guests");

const tripModal =
    document.getElementById("trip-modal");

const closeTripModal =
    document.getElementById(
        "close-trip-modal"
    );

const tripItems =
    document.getElementById("trip-items");

const tripEmpty =
    document.getElementById("trip-empty");

const tripSummary =
    document.getElementById("trip-summary");

const tripPeople =
    document.getElementById("trip-people");

const tripSubtotal =
    document.getElementById(
        "trip-subtotal"
    );

const tripPromoDiscount =
    document.getElementById(
        "trip-promo-discount"
    );

const tripGroupDiscount =
    document.getElementById(
        "trip-group-discount"
    );

const tripTotal =
    document.getElementById("trip-total");

const promoCode =
    document.getElementById("promo-code");

const applyPromo =
    document.getElementById("apply-promo");

const promoMessage =
    document.getElementById(
        "promo-message"
    );

const makeBooking =
    document.getElementById(
        "make-booking"
    );


// =========================================================
// ACTIVITY MODAL ELEMENTS
// =========================================================

const activityModal =
    document.getElementById(
        "activity-modal"
    );

const closeActivityModal =
    document.getElementById(
        "close-activity-modal"
    );

const activityModalTitle =
    document.getElementById(
        "activity-modal-title"
    );

const activityModalLocation =
    document.getElementById(
        "activity-modal-location"
    );

const activityModalImage =
    document.getElementById(
        "activity-modal-image"
    );

const activityModalDescription =
    document.getElementById(
        "activity-modal-description"
    );

const activityModalPrice =
    document.getElementById(
        "activity-modal-price"
    );

const activityModalDuration =
    document.getElementById(
        "activity-modal-duration"
    );

const activityModalCapacity =
    document.getElementById(
        "activity-modal-capacity"
    );

const modalAddTrip =
    document.getElementById(
        "modal-add-trip"
    );


// =========================================================
// LOGIN ELEMENTS
// =========================================================

const loginButton =
    document.getElementById(
        "login-btn"
    );

const loginModal =
    document.getElementById(
        "login-modal"
    );

const closeLoginModal =
    document.getElementById(
        "close-login-modal"
    );

const loginForm =
    document.getElementById(
        "login-form"
    );

const loginMessage =
    document.getElementById(
        "login-message"
    );

const loginEmail =
    document.getElementById(
        "login-email"
    );

const loginPassword =
    document.getElementById(
        "login-password"
    );

const loginView =
    document.getElementById(
        "login-view"
    );

const registerView =
    document.getElementById(
        "register-view"
    );

const showRegisterButton =
    document.getElementById(
        "show-register"
    );

const showLoginButton =
    document.getElementById(
        "show-login"
    );

const registerForm =
    document.getElementById(
        "register-form"
    );

const registerMessage =
    document.getElementById(
        "register-message"
    );

const footerLogin =
    document.getElementById(
        "footer-login"
    );

const footerTrip =
    document.getElementById(
        "footer-trip"
    );


// =========================================================
// INITIALISE
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        loadSession();

        updateLoginButton();

        updateTripCount();

        setupEventListeners();

        await loadCategories();

        await loadActivities();

        await loadHotels();

    }
);


// =========================================================
// SESSION MANAGEMENT
// =========================================================

function loadSession() {

    const savedSession =
        localStorage.getItem(
            "wanderxploreSession"
        );


    if (!savedSession) {

        loggedInUser = null;

        return;

    }


    try {

        const session =
            JSON.parse(
                savedSession
            );


        if (
            !session.user ||
            !session.expiresAt
        ) {

            logoutUser(false);

            return;

        }


        if (
            Date.now() >=
            session.expiresAt
        ) {

            logoutUser(false);

            return;

        }


        loggedInUser =
            session.user;


        startSessionTimer();


    } catch (error) {

        console.error(
            "Session loading error:",
            error
        );


        logoutUser(false);

    }

}


function saveSession() {

    if (!loggedInUser) {
        return;
    }


    const session = {

        user:
            loggedInUser,

        expiresAt:
            Date.now() +
            SESSION_DURATION

    };


    localStorage.setItem(
        "wanderxploreSession",
        JSON.stringify(session)
    );


    startSessionTimer();

}


function resetSessionTimer() {

    if (!loggedInUser) {
        return;
    }


    saveSession();

}


function startSessionTimer() {

    if (sessionTimer) {

        clearTimeout(
            sessionTimer
        );

    }


    const savedSession =
        localStorage.getItem(
            "wanderxploreSession"
        );


    if (!savedSession) {
        return;
    }


    try {

        const session =
            JSON.parse(
                savedSession
            );


        const remaining =
            session.expiresAt -
            Date.now();


        if (remaining <= 0) {

            logoutUser(true);

            return;

        }


        sessionTimer =
            setTimeout(
                function () {

                    logoutUser(true);

                },
                remaining
            );


    } catch (error) {

        console.error(
            "Session timer error:",
            error
        );

    }

}


function logoutUser(
    showMessage = true
) {

    saveTripForUser();

    loggedInUser = null;


    localStorage.removeItem(
        "wanderxploreSession"
    );


    if (sessionTimer) {

        clearTimeout(
            sessionTimer
        );

        sessionTimer = null;

    }


    updateLoginButton();


    if (showMessage) {

        showToast(
            "Your session has expired. Please log in again."
        );

    }

}


// =========================================================
// USER ACTIVITY / INACTIVITY
// =========================================================

let lastActivityReset = 0;


function registerUserActivity() {

    if (!loggedInUser) {
        return;
    }


    const now =
        Date.now();


    if (
        now -
        lastActivityReset <
        60 * 1000
    ) {

        return;

    }


    lastActivityReset =
        now;


    resetSessionTimer();

}


[
    "click",
    "keydown",
    "mousemove",
    "scroll",
    "touchstart"
].forEach(
    function (eventName) {

        document.addEventListener(
            eventName,
            registerUserActivity,
            {
                passive: true
            }
        );

    }
);

function showRegister() {

    loginView.style.display =
        "none";

    registerView.style.display =
        "block";

    loginMessage.textContent =
        "";

    registerMessage.textContent =
        "";

}


function showLogin() {

    registerView.style.display =
        "none";

    loginView.style.display =
        "block";

    loginMessage.textContent =
        "";

    registerMessage.textContent =
        "";

}
// =========================================================
// EVENT LISTENERS
// =========================================================

function setupEventListeners() {

    tripGuestsSelect.addEventListener(
    "change",
    function () {

        tripGuests =
            Number(
                tripGuestsSelect.value
            );
            saveTripForUser();

        updateTripSummary();

    }
);

    tripButton.addEventListener(
        "click",
        function () {

            renderTrip();

            tripModal.classList.add(
                "show"
            );

        }
    );


    closeTripModal.addEventListener(
        "click",
        closeTrip
    );


    tripModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                tripModal
            ) {

                closeTrip();

            }

        }
    );


    closeActivityModal.addEventListener(
        "click",
        closeActivityDetails
    );


    activityModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                activityModal
            ) {

                closeActivityDetails();

            }

        }
    );


    modalAddTrip.addEventListener(
    "click",
    function () {

        if (!selectedActivity) {
            return;
        }

        const dateInput =
            document.getElementById(
                "activity-booking-date"
            );

        const selectedSessionButton =
            document.querySelector(
                ".session-button.selected"
            );

        const bookingDate =
            dateInput
                ? dateInput.value
                : "";

        const selectedSession =
            selectedSessionButton
                ? selectedSessionButton.dataset.session
                : null;


        if (!bookingDate && !selectedSession) {

            showToast(
                "Please select a date and session."
            );

            return;

        }


        if (!bookingDate) {

            showToast(
                "Please select a date."
            );

            return;

        }


        if (!selectedSession) {

            showToast(
                "Please select a session."
            );

            return;

        }


        addToTrip(
            selectedActivity
        );

        closeActivityDetails();

    }
);


    loginButton.addEventListener(
        "click",
        openLogin
    );


    closeLoginModal.addEventListener(
        "click",
        closeLogin
    );


    loginModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                loginModal
            ) {

                closeLogin();

            }

        }
    );


    loginForm.addEventListener(
        "submit",
        handleLogin
    );

    showRegisterButton.addEventListener(
    "click",
    showRegister
);


showLoginButton.addEventListener(
    "click",
    showLogin
);


    footerLogin.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            openLogin();

        }
    );


    footerTrip.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            tripModal.classList.add(
                "show"
            );

            renderTrip();

        }
    );


    applyPromo.addEventListener(
        "click",
        applyPromotionCode
    );


    makeBooking.addEventListener(
        "click",
        handleMakeBooking
    );


    searchButton.addEventListener(
        "click",
        performSearch
    );


    showAllButton.addEventListener(
        "click",
        function () {

            showAllActivities =
                !showAllActivities;

            renderActivities(
                activities
            );

        }
    );


    viewAllCategoriesButton.addEventListener(
        "click",
        function () {

            document
                .getElementById(
                    "activities"
                )
                .scrollIntoView({
                    behavior: "smooth"
                });

        }
    );


    searchCategory.addEventListener(
        "change",
        performSearch
    );

}


// =========================================================
// LOAD CATEGORIES
// =========================================================

async function loadCategories() {

    try {

        const response =
            await fetch(
                "/api/categories"
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load categories."
            );

        }


        categories =
            await response.json();


        renderCategories();

        populateCategorySearch();

    } catch (error) {

        console.error(
            "Category loading error:",
            error
        );


        categoryGrid.innerHTML = `
            <p class="loading">
                Categories could not be loaded.
            </p>
        `;

    }

}


// =========================================================
// RENDER CATEGORIES
// =========================================================

function renderCategories() {

    categoryGrid.innerHTML = "";


    if (
        !categories ||
        categories.length === 0
    ) {

        categoryGrid.innerHTML = `
            <p class="loading">
                No categories available.
            </p>
        `;

        return;

    }


    categories.forEach(
        function (category) {

            const card =
                document.createElement(
                    "button"
                );


            card.type = "button";

            card.className =
                "category-card";


            const image =
                getCategoryImage(
                    category.name
                );


            card.innerHTML = `

                <img
                    class="category-image"
                    src="${image}"
                    alt="${escapeHTML(
                        category.name
                    )}"
                    onerror="
                        this.style.display='none'
                    "
                >

                <div
                    class="category-overlay"
                >

                    <span
                        class="category-title"
                    >
                        ${escapeHTML(
                            category.name
                        )}
                    </span>

                </div>

            `;


            card.addEventListener(
                "click",
                function () {

                    searchCategory.value =
                        String(
                            category.categoryid
                        );

                    performSearch();

                }
            );


            categoryGrid.appendChild(
                card
            );

        }
    );

}


// =========================================================
// CATEGORY SEARCH DROPDOWN
// =========================================================

function populateCategorySearch() {

    searchCategory.innerHTML = `
        <option value="all">
            All Activities
        </option>
    `;


    categories.forEach(
        function (category) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                category.categoryid;


            option.textContent =
                category.name;


            searchCategory.appendChild(
                option
            );

        }
    );

}


// =========================================================
// CATEGORY IMAGE
// =========================================================

function getCategoryImage(
    categoryName
) {

    const name =
        String(categoryName)
            .toLowerCase();


    if (
        name.includes("adventure")
    ) {

        return "images/hiking.jpeg";

    }


    if (
        name.includes("cultural")
    ) {

        return "images/zuluCulture.jpg";

    }


    if (
        name.includes("nature")
    ) {

        return "images/safariElephants.jpg";

    }


    if (
        name.includes("city")
    ) {

        return "images/mosesMabhida.jpeg";

    }


    return "images/beach.jpg";

}


// =========================================================
// LOAD ACTIVITIES
// =========================================================

async function loadActivities() {

    try {

        activityGrid.innerHTML = `
            <p class="loading">
                Loading activities...
            </p>
        `;


        const response =
            await fetch(
                "/api/activities"
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load activities."
            );

        }


        const data =
            await response.json();


        activities =
            Array.isArray(data)
                ? data
                : (
                    data.activities ||
                    []
                );


        renderActivities(
            activities
        );

    } catch (error) {

        console.error(
            "Activity loading error:",
            error
        );


        activityGrid.innerHTML = `
            <p class="loading">
                Activities could not be loaded.
            </p>
        `;

    }

}


// =========================================================
// RENDER ACTIVITIES
// =========================================================

function renderActivities(
    activityList
) {

    activityGrid.innerHTML = "";


    if (
        !activityList ||
        activityList.length === 0
    ) {

        activityGrid.innerHTML = `
            <div class="empty-area">

                <p>
                    No activities found.
                </p>

            </div>
        `;

        return;

    }


    let items =
        [...activityList];


    if (!showAllActivities) {

        items =
            items.slice(0, 8);

    }


    activityHeading.textContent =
        items.length === activityList.length
            ? "Available Activities"
            : "Featured Activities";


    showAllButton.textContent =
        items.length === activityList.length
            ? "Show featured →"
            : "Show all →";


    items.forEach(
        function (activity) {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "activity-card";


            const image =
                getActivityImage(
                    activity
                );


            const price =
                Number(
                    activity.price || 0
                );


            const duration =
                activity.durationminutes
                    ? `${activity.durationminutes} min`
                    : "Flexible";


            const location =
                getActivityLocation(
                    activity.locationid
                );


            card.innerHTML = `

                <img
                    class="card-image"
                    src="${escapeHTML(
                        image
                    )}"
                    alt="${escapeHTML(
                        activity.name
                    )}"
                    onerror="
                        this.src='images/logo.jpeg'
                    "
                >


                <div class="activity-body">

                    <h3>
                        ${escapeHTML(
                            activity.name
                        )}
                    </h3>


                    <p class="location">
                        ${escapeHTML(
                            location
                        )}
                    </p>


                    <p class="muted">
                        ${escapeHTML(
                            activity.description ||
                            "Explore this experience."
                        )}
                    </p>


                    <p class="rating">
                        ★★★★★
                    </p>


                    <div class="card-bottom">

                        <span class="price">
                            R${price.toFixed(2)}
                        </span>


                        <div class="activity-buttons">

                            <button
                                type="button"
                                class="secondary-btn details-btn"
                            >
                                Details
                            </button>


                            <button
                                type="button"
                                class="small-btn add-trip-btn"
                            >
                                Add
                            </button>

                        </div>

                    </div>

                </div>

            `;


            const detailsButton =
                card.querySelector(
                    ".details-btn"
                );


            detailsButton.addEventListener(
                "click",
                function () {

                    openActivityDetails(
                        activity
                    );

                }
            );


            const addButton =
                card.querySelector(
                    ".add-trip-btn"
                );


           addButton.addEventListener(
    "click",
    function () {

        openActivityDetails(
            activity
        );

    }
);


            activityGrid.appendChild(
                card
            );

        }
    );

}


// =========================================================
// ACTIVITY IMAGE
// =========================================================

function getActivityImage(
    activity
) {

    if (
        activity.image &&
        activity.image.trim()
    ) {

        return activity.image;

    }


    const name =
        String(activity.name || "")
            .toLowerCase();


    if (
        name.includes("sky") ||
        name.includes("dive")
    ) {

        return "images/skyDiving.jpg";

    }


    if (
        name.includes("whale")
    ) {

        return "images/whale.jpg";

    }


    if (
        name.includes("safari") ||
        name.includes("elephant") ||
        name.includes("wild")
    ) {

        return "images/safariElephants.jpg";

    }


    if (
        name.includes("beach") ||
        name.includes("ocean") ||
        name.includes("marine")
    ) {

        return "images/beach.jpg";

    }


    if (
        name.includes("culture") ||
        name.includes("zulu")
    ) {

        return "images/zuluCulture.jpg";

    }


    if (
        name.includes("mountain") ||
        name.includes("hike")
    ) {

        return "images/hiking.jpeg";

    }


    if (
        name.includes("balloon")
    ) {

        return "images/hotAirBalloon.jpg";

    }


    return "images/logo.jpeg";

}


// =========================================================
// LOCATION
// =========================================================

function getActivityLocation(
    locationId
) {

    const locationMap = {

        1: "Durban",

        2: "Metafra",

        3: "uShaka Marine area",

        4: "Underberg"

    };


    return (
        locationMap[
            Number(locationId)
        ] ||
        "South Africa"
    );

}


// =========================================================
// ACTIVITY DETAILS
// =========================================================

function openActivityDetails(activity) {

    selectedActivity = activity;

    activityModalTitle.textContent =
        activity.name;

    activityModalLocation.textContent =
        getActivityLocation(activity.locationid);

    activityModalImage.src =
        getActivityImage(activity);

    activityModalImage.alt =
        activity.name;

    activityModalDescription.textContent =
        activity.description ||
        "Discover this South African experience.";

    activityModalPrice.textContent =
        `R${Number(activity.price || 0).toFixed(2)}`;

    activityModalDuration.textContent =
        activity.durationminutes
            ? `${activity.durationminutes} minutes`
            : "Flexible";

    activityModalCapacity.textContent =
        activity.capacity
            ? `${activity.capacity} people`
            : "Not specified";


    // ==========================================
    // CREATE BOOKING CONTROLS
    // ==========================================

    createBookingControls();


    activityModal.classList.add("show");

}

function createBookingControls() {

    // Remove old controls if they already exist
    const oldControls =
        document.getElementById(
            "activity-booking-controls"
        );

    if (oldControls) {
        oldControls.remove();
    }


    const controls =
        document.createElement("div");

    controls.id =
        "activity-booking-controls";


    controls.innerHTML = `

        <div class="booking-controls">

            <h3>
                Book this activity
            </h3>


            <div class="booking-control-group">

                <label for="activity-booking-date">
                    DATE
                </label>

                <input
                    type="date"
                    id="activity-booking-date"
                >

            </div>


            <div class="booking-control-group">

                <label>
                    SESSION
                </label>

                <div class="session-buttons">

                    <button
                        type="button"
                        class="session-button"
                        data-session="morning"
                    >
                        <strong>
                            Morning
                        </strong>

                        <span>
                            10:00 – 12:00
                        </span>

                    </button>


                    <button
                        type="button"
                        class="session-button"
                        data-session="midday"
                    >
                        <strong>
                            Midday
                        </strong>

                        <span>
                            13:00 – 15:00
                        </span>

                    </button>


                    <button
                        type="button"
                        class="session-button"
                        data-session="afternoon"
                    >
                        <strong>
                            Afternoon
                        </strong>

                        <span>
                            16:00 – 18:00
                        </span>

                    </button>

                </div>

            </div>


            <div class="booking-control-group">

                <label for="activity-booking-guests">
                    GUESTS
                </label>

                <select
                    id="activity-booking-guests"
                >

                    <option value="1">
                        1 Guest
                    </option>

                    <option value="2" selected>
                        2 Guests
                    </option>

                    <option value="3">
                        3 Guests
                    </option>

                    <option value="4">
                        4 Guests
                    </option>

                    <option value="5">
                        5 Guests
                    </option>

                    <option value="6">
                        6 Guests
                    </option>

                    <option value="7">
                        7 Guests
                    </option>

                    <option value="8">
                        8 Guests
                    </option>

                </select>

            </div>


            <p
                id="booking-selection-message"
                class="booking-selection-message"
            >
                Select a date and session.
            </p>


            <button
                type="button"
                class="confirm-activity-booking"
                id="confirm-activity-booking"
            >
                Confirm Booking
            </button>

        </div>

    `;


    // Put booking controls before the existing Add button
    modalAddTrip.parentElement.insertBefore(
        controls,
        modalAddTrip
    );


    // ==========================================
    // SESSION BUTTONS
    // ==========================================

    const sessionButtons =
        controls.querySelectorAll(
            ".session-button"
        );


    let selectedSession = null;


    sessionButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    sessionButtons.forEach(
                        function (otherButton) {

                            otherButton.classList.remove(
                                "selected"
                            );

                        }
                    );


                    button.classList.add(
                        "selected"
                    );


                    selectedSession =
                        button.dataset.session;


                   const message =
    document.getElementById(
        "booking-selection-message"
    );

if (message) {

    message.textContent =
        "Date and session selected.";

}

                }
            );

        }
    );


    // ==========================================
    // CONFIRM BOOKING
    // ==========================================

   

}


function closeActivityDetails() {

    activityModal.classList.remove(
        "show"
    );

    selectedActivity = null;

}


// =========================================================
// ADD TO TRIP
// =========================================================
function addToTrip(activity) {

    const existingItem =
        tripCart.find(
            item =>
                item.activityid === activity.activityid
        );

    if (existingItem) {

        showToast(
            `${activity.name} is already in your trip.`
        );

        return;
    }

    tripCart.push({
        activityid: activity.activityid,
        name: activity.name,
        price: activity.price,
        image: activity.image
    });
    saveTripForUser();

    updateTripCount();

    renderTrip();

    updateTripSummary();

    showToast(
        `${activity.name} added to your trip.`
    );
}




// =========================================================
// REMOVE FROM TRIP
// =========================================================

function removeFromTrip(
    activityId
) {

    tripCart =
        tripCart.filter(
            function (item) {

                return (
                    item.activityid !==
                    activityId
                );

            }
        );
        saveTripForUser();


    updateTripCount();

    renderTrip();

}


// =========================================================
// CHANGE QUANTITY
// =========================================================




// =========================================================
// CART COUNT
// =========================================================


function updateTripCount() {

    const count =
        tripCart.length;


    tripCount.textContent =
        count;

}




// =========================================================
// CALCULATE PEOPLE
// =========================================================

function calculatePeople() {

    return tripGuests;

}


// =========================================================
// CALCULATE SUBTOTAL
// =========================================================

function calculateSubtotal() {

    const people =
        calculatePeople();


    return tripCart.reduce(
        function (
            total,
            item
        ) {

            return (
                total +
                (
                    Number(item.price) *
                    people
                )
            );

        },
        0
    );

}



// =========================================================
// RENDER TRIP
// =========================================================


function renderTrip() {

    tripItems.innerHTML = "";


    if (
        tripCart.length === 0
    ) {

        tripEmpty.style.display =
            "block";


        tripSummary.style.display =
            "none";


        return;

    }


    tripEmpty.style.display =
        "none";


    tripSummary.style.display =
        "block";


    tripCart.forEach(
        function (item) {

            const element =
                document.createElement(
                    "div"
                );


            element.className =
                "trip-item";


            element.innerHTML = `

                <img
                    class="trip-item-image"
                    src="${escapeHTML(
                        item.image
                    )}"
                    alt="${escapeHTML(
                        item.name
                    )}"
                >


                <div class="trip-item-info">

                    <h3>
                        ${escapeHTML(
                            item.name
                        )}
                    </h3>


                    <div class="trip-item-price">

                        R${Number(
                            item.price
                        ).toFixed(2)}

                    </div>


                    <button
                        type="button"
                        class="remove-trip-item"
                        data-id="${item.activityid}"
                    >
                        Remove
                    </button>

                </div>

            `;


            tripItems.appendChild(
                element
            );

        }
    );


    tripItems
        .querySelectorAll(
            ".remove-trip-item"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        removeFromTrip(
                            Number(
                                button.dataset.id
                            )
                        );

                    }
                );

            }
        );


    updateTripSummary();

}




// =========================================================
// UPDATE TRIP SUMMARY
// =========================================================

function updateTripSummary() {

    const people =
        calculatePeople();


    const subtotal =
        calculateSubtotal();


    let promoDiscount = 0;

    let groupDiscount = 0;


    if (
        people > 7
    ) {

        groupDiscount =
            subtotal * 0.05;

    }


    if (
        appliedPromotion
    ) {

        promoDiscount =
            subtotal *
            (
                Number(
                    appliedPromotion
                        .discountpercentage
                ) / 100
            );

    }


    const total =
        Math.max(
            subtotal -
            promoDiscount -
            groupDiscount,
            0
        );


    tripPeople.textContent =
        people;


    tripSubtotal.textContent =
        `R${subtotal.toFixed(2)}`;


    tripPromoDiscount.textContent =
        `-R${promoDiscount.toFixed(2)}`;


    tripGroupDiscount.textContent =
        `-R${groupDiscount.toFixed(2)}`;


    tripTotal.textContent =
        `R${total.toFixed(2)}`;

}


// =========================================================
// APPLY PROMOTION
// =========================================================

async function applyPromotionCode() {

    const code =
        promoCode.value.trim();


    if (!code) {

        appliedPromotion =
            null;


        promoMessage.textContent =
            "Please enter a promotion code.";


        promoMessage.style.color =
            "#b84b4b";


        updateTripSummary();

        return;

    }


    try {

        applyPromo.disabled =
            true;


        applyPromo.textContent =
            "Checking...";


        const response =
            await fetch(
                "/api/promotions/validate",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        code: code
                    })

                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.valid
        ) {

            appliedPromotion =
                null;


            promoMessage.textContent =
                data.error ||
                "Invalid promotion code.";


            promoMessage.style.color =
                "#b84b4b";


            updateTripSummary();

            return;

        }


        appliedPromotion =
            data.promotion;


        promoMessage.textContent =
            `${data.promotion.code} applied — ${data.promotion.discountpercentage}% discount.`;


        promoMessage.style.color =
            "var(--green-2)";


        updateTripSummary();

    } catch (error) {

        console.error(
            "Promotion validation error:",
            error
        );


        appliedPromotion =
            null;


        promoMessage.textContent =
            "Could not validate promotion code.";


        promoMessage.style.color =
            "#b84b4b";


    } finally {

        applyPromo.disabled =
            false;


        applyPromo.textContent =
            "Apply";

    }

}


// =========================================================
// MAKE BOOKING
// =========================================================

function handleMakeBooking() {

    if (
        tripCart.length === 0
    ) {

        showToast(
            "Your trip is empty."
        );

        return;

    }


    if (!loggedInUser) {

        closeTrip();

        openLogin();

        loginMessage.textContent =
            "Please login before making a booking.";

        loginMessage.style.color =
            "var(--green-2)";

        return;

    }


    showToast(
        "Booking API is the next backend step."
    );

}


// =========================================================
// SEARCH
// =========================================================

function performSearch() {

    const searchText =
        whereInput.value
            .trim()
            .toLowerCase();


    const categoryValue =
        searchCategory.value;


    let filtered =
        [...activities];


    if (searchText) {

        filtered =
            filtered.filter(
                function (activity) {

                    const searchable =
                        `
                        ${activity.name || ""}
                        ${activity.description || ""}
                        ${getActivityLocation(
                            activity.locationid
                        )}
                        `.toLowerCase();


                    return searchable.includes(
                        searchText
                    );

                }
            );

    }


    if (
        categoryValue &&
        categoryValue !== "all"
    ) {

        filtered =
            filtered.filter(
                function (activity) {

                    return (
                        String(
                            activity.categoryid
                        ) ===
                        String(
                            categoryValue
                        )
                    );

                }
            );

    }


    showAllActivities = true;


    renderActivities(
        filtered
    );


    document
        .getElementById(
            "activities"
        )
        .scrollIntoView({
            behavior: "smooth"
        });

}


// =========================================================
// LOGIN
// =========================================================

function openLogin() {

    loginMessage.textContent = "";

    loginModal.classList.add(
        "show"
    );

}


function closeLogin() {

    loginModal.classList.remove(
        "show"
    );

}


// =========================================================
// HANDLE LOGIN
// =========================================================

async function handleLogin(
    event
) {

    event.preventDefault();


    const email =
        loginEmail.value.trim();


    const password =
        loginPassword.value;


    if (
        !email ||
        !password
    ) {

        loginMessage.textContent =
            "Email and password are required.";

        loginMessage.style.color =
            "#b84b4b";

        return;

    }


    try {

        loginMessage.textContent =
            "Logging in...";


        loginMessage.style.color =
            "var(--muted)";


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

            loginMessage.textContent =
                data.error ||
                "Login failed.";

            loginMessage.style.color =
                "#b84b4b";

            return;

        }


        loggedInUser =
    data.user;

loadTripForUser();

saveSession();


        loginMessage.textContent =
            "Login successful!";


        loginMessage.style.color =
            "var(--green-2)";


        updateLoginButton();


        setTimeout(
            function () {

                closeLogin();

            },
            700
        );


    } catch (error) {

        console.error(
            "Login error:",
            error
        );


        loginMessage.textContent =
            "Could not connect to the server.";

        loginMessage.style.color =
            "#b84b4b";

    }

}


// =========================================================
// LOGIN BUTTON STATE
// =========================================================

function updateLoginButton() {

    if (
        loggedInUser
    ) {

        loginButton.textContent =
            `Hi, ${
                loggedInUser.firstname ||
                "Traveller"
            }`;

    } else {

        loginButton.textContent =
            "Login";

    }

}


// =========================================================
// CLOSE TRIP
// =========================================================

function closeTrip() {

    tripModal.classList.remove(
        "show"
    );

}


// =========================================================
// TOAST
// =========================================================

function showToast(
    message
) {

    const toast =
        document.getElementById(
            "toast"
        );


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    setTimeout(
        function () {

            toast.classList.remove(
                "show"
            );

        },
        2500
    );

}


// =========================================================
// LOAD HOTELS
// =========================================================

async function loadHotels() {

    try {

        hotelGrid.innerHTML = `
            <p class="loading">
                Loading hotels...
            </p>
        `;


        const response =
            await fetch(
                "/api/hotels"
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load hotels."
            );

        }


        const data =
            await response.json();


        hotels =
            Array.isArray(data)
                ? data
                : (
                    data.hotels ||
                    []
                );


        renderHotels(
            hotels
        );

    } catch (error) {

        console.error(
            "Hotel loading error:",
            error
        );


        hotelGrid.innerHTML = `
            <div class="empty-area">

                <p>
                    Hotels could not be loaded.
                </p>

            </div>
        `;

    }

}


// =========================================================
// RENDER HOTELS
// =========================================================

function renderHotels(
    hotelList
) {

    hotelGrid.innerHTML = "";


    if (
        !hotelList ||
        hotelList.length === 0
    ) {

        hotelGrid.innerHTML = `
            <div class="empty-area">

                <p>
                    No hotels are currently available.
                </p>

                <p class="muted">
                    Check back soon for accommodation options.
                </p>

            </div>
        `;

        return;

    }


    hotelList.forEach(
        function (hotel) {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "hotel-card";


            const image =
                hotel.image &&
                hotel.image.trim()
                    ? hotel.image
                    : "images/logo.jpeg";


            const price =
                Number(
                    hotel.pricepernight || 0
                );


            const rating =
                hotel.rating !== null &&
                hotel.rating !== undefined
                    ? Number(
                        hotel.rating
                    ).toFixed(1)
                    : null;


            const location =
                hotel.locationname ||
                hotel.city ||
                "South Africa";


            card.innerHTML = `

                <img
                    class="card-image"
                    src="${escapeHTML(
                        image
                    )}"
                    alt="${escapeHTML(
                        hotel.name
                    )}"
                    onerror="
                        this.src='images/logo.jpeg'
                    "
                >


                <div class="hotel-body">

                    <h3>
                        ${escapeHTML(
                            hotel.name
                        )}
                    </h3>


                    <p class="location">

                        ${escapeHTML(
                            location
                        )}

                    </p>


                    ${
                        hotel.description
                            ? `
                                <p class="hotel-distance">

                                    ${escapeHTML(
                                        hotel.description
                                    )}

                                </p>
                            `
                            : ""
                    }


                    ${
                        rating
                            ? `
                                <p class="rating">
                                    ★ ${rating}
                                </p>
                            `
                            : ""
                    }


                    <p class="hotel-price">

                        From
                        R${price.toFixed(2)}
                        / night

                    </p>

                </div>

            `;


            hotelGrid.appendChild(
                card
            );

        }
    );

}


// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHTML(
    value
) {

    return String(
        value ?? ""
    ).replace(
        /[&<>"']/g,
        function (character) {

            const entities = {

                "&": "&amp;",

                "<": "&lt;",

                ">": "&gt;",

                '"': "&quot;",

                "'": "&#039;"

            };


            return entities[
                character
            ];

        }
    );

}


// =========================================================
// ESCAPE KEY
// =========================================================

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key ===
            "Escape"
        ) {

            closeTrip();

            closeActivityDetails();

            closeLogin();

        }

    }
);
