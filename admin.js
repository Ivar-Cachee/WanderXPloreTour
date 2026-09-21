
/* =========================================
   TEMPORARY DATA
   Later this will come from Supabase
========================================= */

let activities =
    JSON.parse(localStorage.getItem("wanderActivities")) || [

        {
            id: 1,
            name: "Durban City Tour",
            location: "Durban",
            category: "Tour",
            price: 450
        },

        {
            id: 2,
            name: "Moses Mabhida Stadium",
            location: "Durban",
            category: "Adventure",
            price: 300
        }

    ];


/* =========================================
   DASHBOARD COUNTERS
   These are temporary.
   Later they will come from Supabase.
========================================= */

let visitorCount =
    Number(localStorage.getItem("wanderVisitors")) || 0;

let userCount =
    Number(localStorage.getItem("wanderUsers")) || 0;

let bookingCount =
    Number(localStorage.getItem("wanderBookings")) || 0;


/* =========================================
   UPDATE DASHBOARD
========================================= */

function updateDashboard() {

    // Main dashboard cards

    document.getElementById("visitorCount").textContent =
        visitorCount;

    document.getElementById("userCount").textContent =
        userCount;

    document.getElementById("bookingCount").textContent =
        bookingCount;

    document.getElementById("activityCount").textContent =
        activities.length;


    // Dashboard summary

    document.getElementById("summaryVisitors").textContent =
        visitorCount;

    document.getElementById("summaryUsers").textContent =
        userCount;

    document.getElementById("summaryBookings").textContent =
        bookingCount;
}


/* =========================================
   PAGE NAVIGATION
========================================= */

const navButtons =
    document.querySelectorAll(".nav-btn[data-page]");


navButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const pageName =
            button.getAttribute("data-page");

        openPage(pageName);

    });

});


function openPage(pageName) {

    // Hide all pages

    const pages =
        document.querySelectorAll(".page");


    pages.forEach(function(page) {

        page.classList.remove("active-page");

    });


    // Show selected page

    const selectedPage =
        document.getElementById(pageName);


    if (selectedPage) {

        selectedPage.classList.add("active-page");

    }


    // Remove active class from sidebar buttons

    navButtons.forEach(function(button) {

        button.classList.remove("active");

    });


    // Add active class to selected sidebar button

    const selectedButton =
        document.querySelector(
            `.nav-btn[data-page="${pageName}"]`
        );


    if (selectedButton) {

        selectedButton.classList.add("active");

    }


    // Change page title

    const pageTitles = {

        dashboard: "Dashboard",

        activities: "Activities",

        payments: "Payments",

        usersBookings: "Users + Bookings",

        invoice: "Invoice"

    };


    document.getElementById("pageTitle").textContent =
        pageTitles[pageName] || "Admin";

}


/* =========================================
   ACTIVITIES
========================================= */

const showAddActivity =
    document.getElementById("showAddActivity");


const activityFormContainer =
    document.getElementById("activityFormContainer");


/*
   Show Add Activity form
*/

showAddActivity.addEventListener("click", function() {

    activityFormContainer.classList.remove("hidden");

});


/*
   Cancel Add Activity
*/

document.getElementById("cancelActivity")
    .addEventListener("click", function() {

        activityFormContainer.classList.add("hidden");

        document.getElementById("activityForm").reset();

    });


/* =========================================
   ADD ACTIVITY
========================================= */

document.getElementById("activityForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();


        // Get information from the form

        const activityName =
            document.getElementById("activityName").value;

        const activityLocation =
            document.getElementById("activityLocation").value;

        const activityPrice =
            Number(
                document.getElementById("activityPrice").value
            );

        const activityCategory =
            document.getElementById("activityCategory").value;

        const activityDescription =
            document.getElementById("activityDescription").value;


        // Create new activity object

        const newActivity = {

            id: Date.now(),

            name: activityName,

            location: activityLocation,

            category: activityCategory,

            price: activityPrice,

            description: activityDescription

        };


        // Add activity to array

        activities.push(newActivity);


        // Temporarily save activity

        localStorage.setItem(
            "wanderActivities",
            JSON.stringify(activities)
        );


        // Update table

        displayActivities();


        // Update dashboard number

        updateDashboard();


        // Clear form

        document.getElementById("activityForm").reset();


        // Hide form

        activityFormContainer.classList.add("hidden");


        alert("Activity added successfully!");

    });


/* =========================================
   DISPLAY ACTIVITIES
========================================= */

function displayActivities() {

    const activitiesTable =
        document.getElementById("activitiesTable");


    // Clear existing rows

    activitiesTable.innerHTML = "";


    // Add each activity to the table

    activities.forEach(function(activity) {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                ${activity.id}
            </td>

            <td>
                ${activity.name}
            </td>

            <td>
                ${activity.location}
            </td>

            <td>
                ${activity.category}
            </td>

            <td>
                R${activity.price.toFixed(2)}
            </td>

            <td>

                <button
                    class="delete-btn"
                    onclick="deleteActivity(${activity.id})">

                    <i class="fa-solid fa-trash"></i>
                    Delete

                </button>

            </td>

        `;


        activitiesTable.appendChild(row);

    });

}


/* =========================================
   DELETE ACTIVITY
========================================= */

function deleteActivity(activityId) {

    const answer =
        confirm(
            "Are you sure you want to delete this activity?"
        );


    if (!answer) {

        return;

    }


    // Remove activity from array

    activities =
        activities.filter(function(activity) {

            return activity.id !== activityId;

        });


    // Temporarily save updated activities

    localStorage.setItem(
        "wanderActivities",
        JSON.stringify(activities)
    );


    // Update activity table

    displayActivities();


    // Update dashboard activity count

    updateDashboard();


    alert("Activity deleted successfully!");

}


/* =========================================
   GENERATE INVOICE
========================================= */

function generateInvoice() {

    /*
       TEMPORARY BOOKING DATA

       Later this information will be
       fetched from Supabase.
    */

    const customer = {

        name: "Example Customer",

        email: "customer@email.com",

        phone: "071 234 5678",

        bookingId: "BK-0001",

        activity: "Durban City Tour",

        travelDate: "25 September 2026",

        quantity: 2,

        unitPrice: 450

    };


    // Calculate booking total

    const total =
        customer.quantity *
        customer.unitPrice;


    /* =====================================
       CUSTOMER DETAILS
    ===================================== */

    document.getElementById("invoiceCustomer")
        .textContent =
        customer.name;


    document.getElementById("invoiceEmail")
        .textContent =
        customer.email;


    document.getElementById("invoicePhone")
        .textContent =
        customer.phone;


    /* =====================================
       BOOKING DETAILS
    ===================================== */

    document.getElementById("invoiceBooking")
        .textContent =
        customer.bookingId;


    document.getElementById("invoiceActivity")
        .textContent =
        customer.activity;


    document.getElementById("invoiceTravelDate")
        .textContent =
        customer.travelDate;


    /* =====================================
       BOOKING ITEMS
    ===================================== */

    document.getElementById("invoiceItem")
        .textContent =
        customer.activity;


    document.getElementById("invoiceQuantity")
        .textContent =
        customer.quantity;


    document.getElementById("invoiceUnitPrice")
        .textContent =
        "R" + customer.unitPrice.toFixed(2);


    document.getElementById("invoiceItemTotal")
        .textContent =
        "R" + total.toFixed(2);


    /* =====================================
       TOTALS
    ===================================== */

    document.getElementById("invoiceSubtotal")
        .textContent =
        "R" + total.toFixed(2);


    document.getElementById("invoiceTotal")
        .textContent =
        "R" + total.toFixed(2);


    /* =====================================
       INVOICE NUMBER
    ===================================== */

    const invoiceNumber =
        "INV-" + Date.now();


    document.getElementById("invoiceNumber")
        .textContent =
        invoiceNumber;


    document.getElementById("bankReference")
        .textContent =
        invoiceNumber;


    /* =====================================
       INVOICE DATE
    ===================================== */

    const today =
        new Date();


    const formattedDate =
        today.toLocaleDateString(
            "en-ZA",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );


    document.getElementById("invoiceDate")
        .textContent =
        formattedDate;


    /* =====================================
       SHOW INVOICE
    ===================================== */

    openPage("invoice");

}


/* =========================================
   LOGOUT
========================================= */

document.getElementById("logoutBtn")
    .addEventListener("click", function() {

        const answer =
            confirm(
                "Are you sure you want to logout?"
            );


        if (!answer) {

            return;

        }


        /*
           Later we will also sign the admin
           out from Supabase Authentication.
        */

        window.location.href =
            "../pages/login.html";

    });


/* =========================================
   INITIAL LOAD
========================================= */

// Display activities when the page opens

displayActivities();


// Display dashboard numbers

updateDashboard();