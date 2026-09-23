
// ========================================================
// WANDERXPLORETOUR ADMIN
// PHASE 1 CRUD
// ========================================================

const API_BASE = "/api";


// ========================================================
// STATE
// ========================================================

let activities = [];
let categories = [];
let locations = [];
let hotels = [];
let promotions = [];

let editingActivityId = null;
let editingLocationId = null;
let editingHotelId = null;
let editingPromotionId = null;


// ========================================================
// HELPERS
// ========================================================

function getElement(id) {
    return document.getElementById(id);
}


async function apiRequest(endpoint, options = {}) {

    const response = await fetch(
        `${API_BASE}${endpoint}`,
        {
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            },
            ...options
        }
    );

    const data =
        await response.json().catch(() => ({}));


    if (!response.ok) {

        throw new Error(
            data.error ||
            "Something went wrong."
        );

    }

    return data;
}


function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function showToast(message, type = "success") {

    const toast =
        getElement("admin-toast");

    if (!toast) {
        return;
    }

    toast.textContent = message;

    toast.style.background =
        type === "error"
            ? "#c94c4c"
            : "#073b40";

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);
}


// ========================================================
// NAVIGATION
// ========================================================

document
    .querySelectorAll(".nav-item")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const pageName =
                    button.dataset.page;

                document
                    .querySelectorAll(".nav-item")
                    .forEach(item => {
                        item.classList.remove(
                            "active"
                        );
                    });

                button.classList.add("active");


                document
                    .querySelectorAll(".admin-page")
                    .forEach(page => {
                        page.classList.remove(
                            "active"
                        );
                    });


                const target =
                    getElement(
                        `${pageName}-page`
                    );

                if (target) {
                    target.classList.add(
                        "active"
                    );
                }

            }
        );

    });


// ========================================================
// LOAD ACTIVITIES
// ========================================================

async function loadActivities() {

    try {

        activities =
            await apiRequest(
                "/activities"
            );

        renderActivities();
        renderRecentActivities();
        updateCounts();

    } catch (error) {

        console.error(error);

        getElement(
            "activities-list"
        ).innerHTML = `
            <div class="empty-state">
                <h3>Unable to load activities</h3>
                <p>${escapeHtml(error.message)}</p>
            </div>
        `;

    }

}


// ========================================================
// LOAD CATEGORIES
// ========================================================

async function loadCategories() {

    try {

        categories =
            await apiRequest(
                "/categories"
            );

        populateCategorySelect();

    } catch (error) {

        console.error(error);

    }

}


// ========================================================
// LOAD LOCATIONS
// ========================================================

async function loadLocations() {

    try {

        locations =
            await apiRequest(
                "/locations"
            );

        renderLocations();
        populateLocationSelects();
        updateCounts();

    } catch (error) {

        console.error(error);

        getElement(
            "locations-list"
        ).innerHTML = `
            <div class="empty-state">
                <h3>Unable to load locations</h3>
                <p>${escapeHtml(error.message)}</p>
            </div>
        `;

    }

}


// ========================================================
// LOAD HOTELS
// ========================================================

async function loadHotels() {

    try {

        hotels =
            await apiRequest(
                "/hotels"
            );

        renderHotels();
        updateCounts();

    } catch (error) {

        console.error(error);

        getElement(
            "hotels-list"
        ).innerHTML = `
            <div class="empty-state">
                <h3>Unable to load hotels</h3>
                <p>${escapeHtml(error.message)}</p>
            </div>
        `;

    }

}


// ========================================================
// LOAD PROMOTIONS
// ========================================================

async function loadPromotions() {

    try {

        promotions =
            await apiRequest(
                "/promotions"
            );

        renderPromotions();
        updateCounts();

    } catch (error) {

        console.error(error);

        getElement(
            "promotions-list"
        ).innerHTML = `
            <div class="empty-state">
                <h3>Unable to load promotions</h3>
                <p>${escapeHtml(error.message)}</p>
            </div>
        `;

    }

}


// ========================================================
// COUNTS
// ========================================================

function updateCounts() {

    getElement(
        "activity-count"
    ).textContent =
        activities.length;


    getElement(
        "location-count"
    ).textContent =
        locations.length;


    getElement(
        "promotion-count"
    ).textContent =
        promotions.length;


    getElement(
        "hotel-count"
    ).textContent =
        hotels.length;

}


// ========================================================
// ACTIVITIES
// ========================================================

function renderActivities() {

    const container =
        getElement("activities-list");

    if (!activities.length) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No activities yet</h3>
                <p>Add your first tourism activity.</p>
            </div>
        `;

        return;
    }


    container.innerHTML = `
        <div class="admin-list">

            ${activities.map(activity => {

                const category =
                    categories.find(
                        item =>
                            Number(
                                item.categoryid
                            ) ===
                            Number(
                                activity.categoryid
                            )
                    );


                const location =
                    locations.find(
                        item =>
                            Number(
                                item.locationid
                            ) ===
                            Number(
                                activity.locationid
                            )
                    );


                return `
                    <div class="admin-list-item">

                        <div class="admin-list-info">

                            <h3>
                                ${escapeHtml(
                                    activity.name
                                )}
                            </h3>

                            <p>
                                ${escapeHtml(
                                    activity.description ||
                                    "No description"
                                )}
                            </p>

                            <p>
                                Category:
                                ${escapeHtml(
                                    category?.name ||
                                    "Unknown"
                                )}
                                ·
                                Location:
                                ${escapeHtml(
                                    location?.name ||
                                    "Unknown"
                                )}
                            </p>

                            <p>
                                Price:
                                R${Number(
                                    activity.price || 0
                                ).toFixed(2)}
                            </p>

                        </div>


                        <div class="admin-list-actions">

                            <button
                                type="button"
                                class="secondary-button"
                                onclick="editActivity(${activity.activityid})"
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                class="danger-button"
                                onclick="deleteActivity(${activity.activityid})"
                            >
                                Delete
                            </button>

                        </div>

                    </div>
                `;

            }).join("")}

        </div>
    `;

}


function renderRecentActivities() {

    const container =
        getElement(
            "recent-activities"
        );

    const recent =
        activities.slice(0, 5);


    if (!recent.length) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No activities yet</h3>
                <p>Your recently added activities will appear here.</p>
            </div>
        `;

        return;
    }


    container.innerHTML =
        recent.map(activity => `
            <div class="recent-item">

                <strong>
                    ${escapeHtml(
                        activity.name
                    )}
                </strong>

                <span>
                    R${Number(
                        activity.price || 0
                    ).toFixed(2)}
                </span>

            </div>
        `)
        .join("");

}


function populateCategorySelect() {

    const select =
        getElement("category-id");

    if (!select) {
        return;
    }

    select.innerHTML = `
        <option value="">
            Select category
        </option>
    `;


    categories.forEach(category => {

        select.innerHTML += `
            <option value="${category.categoryid}">
                ${escapeHtml(category.name)}
            </option>
        `;

    });

}


function openActivityModal() {

    editingActivityId = null;

    getElement(
        "activity-modal-title"
    ).textContent =
        "Add Activity";


    getElement(
        "activity-modal-eyebrow"
    ).textContent =
        "ADD ACTIVITY";


    getElement(
        "activity-submit-button"
    ).textContent =
        "Add Activity";


    getElement(
        "activity-form"
    ).reset();


    getElement(
        "activity-id"
    ).value = "";


    populateCategorySelect();
    populateLocationSelects();


    getElement(
        "activity-modal"
    ).classList.add("active");

}


function editActivity(activityId) {

    const activity =
        activities.find(
            item =>
                Number(item.activityid) ===
                Number(activityId)
        );


    if (!activity) {
        return;
    }


    editingActivityId =
        activity.activityid;


    populateCategorySelect();
    populateLocationSelects();


    getElement(
        "activity-id"
    ).value =
        activity.activityid;


    getElement(
        "activity-name"
    ).value =
        activity.name || "";


    getElement(
        "activity-description"
    ).value =
        activity.description || "";


    getElement(
        "activity-price"
    ).value =
        activity.price || "";


    getElement(
        "activity-duration"
    ).value =
        activity.durationminutes || "";


    getElement(
        "activity-capacity"
    ).value =
        activity.capacity || "";


    getElement(
        "activity-image"
    ).value =
        activity.image || "";


    getElement(
        "category-id"
    ).value =
        activity.categoryid || "";


    getElement(
        "location-id"
    ).value =
        activity.locationid || "";


    getElement(
        "activity-modal-title"
    ).textContent =
        "Edit Activity";


    getElement(
        "activity-modal-eyebrow"
    ).textContent =
        "EDIT ACTIVITY";


    getElement(
        "activity-submit-button"
    ).textContent =
        "Save Changes";


    getElement(
        "activity-modal"
    ).classList.add("active");

}


async function deleteActivity(activityId) {

    const activity =
        activities.find(
            item =>
                Number(item.activityid) ===
                Number(activityId)
        );


    if (!activity) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${activity.name}"?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiRequest(
            `/activities/${activityId}`,
            {
                method: "DELETE"
            }
        );


        showToast(
            "Activity deleted successfully."
        );


        await loadActivities();

    } catch (error) {

        console.error(error);

        showToast(
            error.message,
            "error"
        );

    }

}


getElement(
    "activity-form"
).addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const activityData = {

            name:
                getElement(
                    "activity-name"
                ).value.trim(),

            description:
                getElement(
                    "activity-description"
                ).value.trim(),

            price:
                Number(
                    getElement(
                        "activity-price"
                    ).value
                ),

            durationminutes:
                getElement(
                    "activity-duration"
                ).value
                    ? Number(
                        getElement(
                            "activity-duration"
                        ).value
                    )
                    : null,

            capacity:
                getElement(
                    "activity-capacity"
                ).value
                    ? Number(
                        getElement(
                            "activity-capacity"
                        ).value
                    )
                    : null,

            categoryid:
                Number(
                    getElement(
                        "category-id"
                    ).value
                ),

            locationid:
                Number(
                    getElement(
                        "location-id"
                    ).value
                ),

            image:
                getElement(
                    "activity-image"
                ).value.trim()

        };


        try {

            if (editingActivityId) {

                await apiRequest(
                    `/activities/${editingActivityId}`,
                    {
                        method: "PUT",
                        body:
                            JSON.stringify(
                                activityData
                            )
                    }
                );


                showToast(
                    "Activity updated successfully."
                );

            } else {

                await apiRequest(
                    "/activities",
                    {
                        method: "POST",
                        body:
                            JSON.stringify(
                                activityData
                            )
                    }
                );


                showToast(
                    "Activity added successfully."
                );

            }


            closeActivityModal();

            await loadActivities();

        } catch (error) {

            console.error(error);

            showToast(
                error.message,
                "error"
            );

        }

    }
);


// ========================================================
// LOCATIONS
// ========================================================

function renderLocations() {

    const container =
        getElement(
            "locations-list"
        );


    if (!locations.length) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No locations yet</h3>
                <p>Add your first destination.</p>
            </div>
        `;

        return;
    }


    container.innerHTML = `
        <div class="admin-list">

            ${locations.map(location => `

                <div class="admin-list-item">

                    <div class="admin-list-info">

                        <h3>
                            ${escapeHtml(
                                location.name
                            )}
                        </h3>

                        <p>
                            ${escapeHtml(
                                location.address ||
                                ""
                            )}
                        </p>

                        <p>
                            ${escapeHtml(
                                location.city ||
                                ""
                            )}
                            ${location.province
                                ? `, ${escapeHtml(
                                    location.province
                                )}`
                                : ""}
                            ${location.country
                                ? `, ${escapeHtml(
                                    location.country
                                )}`
                                : ""}
                        </p>

                    </div>


                    <div class="admin-list-actions">

                        <button
                            type="button"
                            class="secondary-button"
                            onclick="editLocation(${location.locationid})"
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            class="danger-button"
                            onclick="deleteLocation(${location.locationid})"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            `).join("")}

        </div>
    `;

}


function populateLocationSelects() {

    const selects = [

        getElement(
            "location-id"
        ),

        getElement(
            "hotel-location-id"
        )

    ];


    selects.forEach(select => {

        if (!select) {
            return;
        }


        const currentValue =
            select.value;


        select.innerHTML = `
            <option value="">
                Select location
            </option>
        `;


        locations.forEach(location => {

            select.innerHTML += `
                <option
                    value="${location.locationid}"
                >
                    ${escapeHtml(
                        location.name
                    )}
                </option>
            `;

        });


        if (currentValue) {

            select.value =
                currentValue;

        }

    });

}


function openLocationModal() {

    editingLocationId = null;


    getElement(
        "location-form"
    ).reset();


    getElement(
        "location-id"
    ).value = "";


    getElement(
        "location-country"
    ).value =
        "South Africa";


    getElement(
        "location-modal-title"
    ).textContent =
        "Add Location";


    getElement(
        "location-modal"
    ).classList.add("active");

}


function editLocation(locationId) {

    const location =
        locations.find(
            item =>
                Number(item.locationid) ===
                Number(locationId)
        );


    if (!location) {
        return;
    }


    editingLocationId =
        location.locationid;


    getElement(
        "location-id"
    ).value =
        location.locationid;


    getElement(
        "location-name"
    ).value =
        location.name || "";


    getElement(
        "location-address"
    ).value =
        location.address || "";


    getElement(
        "location-city"
    ).value =
        location.city || "";


    getElement(
        "location-province"
    ).value =
        location.province || "";


    getElement(
        "location-country"
    ).value =
        location.country || "";


    getElement(
        "location-latitude"
    ).value =
        location.latitude ?? "";


    getElement(
        "location-longitude"
    ).value =
        location.longitude ?? "";


    getElement(
        "location-modal-title"
    ).textContent =
        "Edit Location";


    getElement(
        "location-modal"
    ).classList.add("active");

}


async function deleteLocation(locationId) {

    const location =
        locations.find(
            item =>
                Number(item.locationid) ===
                Number(locationId)
        );


    if (!location) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${location.name}"?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiRequest(
            `/locations/${locationId}`,
            {
                method: "DELETE"
            }
        );


        showToast(
            "Location deleted successfully."
        );


        await loadLocations();

    } catch (error) {

        console.error(error);

        showToast(
            error.message,
            "error"
        );

    }

}


getElement(
    "location-form"
).addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const locationData = {

            name:
                getElement(
                    "location-name"
                ).value.trim(),

            address:
                getElement(
                    "location-address"
                ).value.trim(),

            city:
                getElement(
                    "location-city"
                ).value.trim(),

            province:
                getElement(
                    "location-province"
                ).value.trim(),

            country:
                getElement(
                    "location-country"
                ).value.trim(),

            latitude:
                getElement(
                    "location-latitude"
                ).value
                    ? Number(
                        getElement(
                            "location-latitude"
                        ).value
                    )
                    : null,

            longitude:
                getElement(
                    "location-longitude"
                ).value
                    ? Number(
                        getElement(
                            "location-longitude"
                        ).value
                    )
                    : null

        };


        try {

            if (editingLocationId) {

                await apiRequest(
                    `/locations/${editingLocationId}`,
                    {
                        method: "PUT",
                        body:
                            JSON.stringify(
                                locationData
                            )
                    }
                );


                showToast(
                    "Location updated successfully."
                );

            } else {

                await apiRequest(
                    "/locations",
                    {
                        method: "POST",
                        body:
                            JSON.stringify(
                                locationData
                            )
                    }
                );


                showToast(
                    "Location added successfully."
                );

            }


            closeLocationModal();

            await loadLocations();

            await loadActivities();

        } catch (error) {

            console.error(error);

            showToast(
                error.message,
                "error"
            );

        }

    }
);


// ========================================================
// HOTELS
// ========================================================

function renderHotels() {

    const container =
        getElement(
            "hotels-list"
        );


    if (!hotels.length) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No hotels yet</h3>
                <p>Add your first accommodation option.</p>
            </div>
        `;

        return;
    }


    container.innerHTML = `
        <div class="admin-list">

            ${hotels.map(hotel => `

                <div class="admin-list-item">

                    <div class="admin-list-info">

                        <h3>
                            ${escapeHtml(
                                hotel.name
                            )}
                        </h3>

                        <p>
                            ${escapeHtml(
                                hotel.description ||
                                "No description"
                            )}
                        </p>

                        <p>
                            R${Number(
                                hotel.pricepernight || 0
                            ).toFixed(2)}
                            per night
                            · Rating:
                            ${hotel.rating ?? "N/A"}
                        </p>

                        <p>
                            Location:
                            ${escapeHtml(
                                hotel.locationname ||
                                "Not specified"
                            )}
                        </p>

                    </div>


                    <div class="admin-list-actions">

                        <button
                            type="button"
                            class="secondary-button"
                            onclick="editHotel(${hotel.hotelid})"
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            class="danger-button"
                            onclick="deleteHotel(${hotel.hotelid})"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            `).join("")}

        </div>
    `;

}


function openHotelModal() {

    editingHotelId = null;


    getElement(
        "hotel-form"
    ).reset();


    getElement(
        "hotel-id"
    ).value = "";


    populateLocationSelects();


    getElement(
        "hotel-modal-title"
    ).textContent =
        "Add Hotel";


    getElement(
        "hotel-modal"
    ).classList.add("active");

}


function editHotel(hotelId) {

    const hotel =
        hotels.find(
            item =>
                Number(item.hotelid) ===
                Number(hotelId)
        );


    if (!hotel) {
        return;
    }


    editingHotelId =
        hotel.hotelid;


    populateLocationSelects();


    getElement(
        "hotel-id"
    ).value =
        hotel.hotelid;


    getElement(
        "hotel-name"
    ).value =
        hotel.name || "";


    getElement(
        "hotel-description"
    ).value =
        hotel.description || "";


    getElement(
        "hotel-price"
    ).value =
        hotel.pricepernight || "";


    getElement(
        "hotel-rating"
    ).value =
        hotel.rating ?? "";


    getElement(
        "hotel-image"
    ).value =
        hotel.image || "";


    getElement(
        "hotel-location-id"
    ).value =
        hotel.locationid || "";


    getElement(
        "hotel-modal-title"
    ).textContent =
        "Edit Hotel";


    getElement(
        "hotel-modal"
    ).classList.add("active");

}


async function deleteHotel(hotelId) {

    const hotel =
        hotels.find(
            item =>
                Number(item.hotelid) ===
                Number(hotelId)
        );


    if (!hotel) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${hotel.name}"?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiRequest(
            `/hotels/${hotelId}`,
            {
                method: "DELETE"
            }
        );


        showToast(
            "Hotel deleted successfully."
        );


        await loadHotels();

    } catch (error) {

        console.error(error);

        showToast(
            error.message,
            "error"
        );

    }

}


getElement(
    "hotel-form"
).addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const hotelData = {

            name:
                getElement(
                    "hotel-name"
                ).value.trim(),

            description:
                getElement(
                    "hotel-description"
                ).value.trim(),

            pricepernight:
                Number(
                    getElement(
                        "hotel-price"
                    ).value
                ),

            rating:
                getElement(
                    "hotel-rating"
                ).value
                    ? Number(
                        getElement(
                            "hotel-rating"
                        ).value
                    )
                    : null,

            image:
                getElement(
                    "hotel-image"
                ).value.trim(),

            locationid:
                getElement(
                    "hotel-location-id"
                ).value
                    ? Number(
                        getElement(
                            "hotel-location-id"
                        ).value
                    )
                    : null

        };


        try {

            if (editingHotelId) {

                await apiRequest(
                    `/hotels/${editingHotelId}`,
                    {
                        method: "PUT",
                        body:
                            JSON.stringify(
                                hotelData
                            )
                    }
                );


                showToast(
                    "Hotel updated successfully."
                );

            } else {

                await apiRequest(
                    "/hotels",
                    {
                        method: "POST",
                        body:
                            JSON.stringify(
                                hotelData
                            )
                    }
                );


                showToast(
                    "Hotel added successfully."
                );

            }


            closeHotelModal();

            await loadHotels();

        } catch (error) {

            console.error(error);

            showToast(
                error.message,
                "error"
            );

        }

    }
);


// ========================================================
// PROMOTIONS
// ========================================================

function renderPromotions() {

    const container =
        getElement(
            "promotions-list"
        );


    if (!promotions.length) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No promotions yet</h3>
                <p>Create your first promotional code.</p>
            </div>
        `;

        return;
    }


    container.innerHTML = `
        <div class="admin-list">

            ${promotions.map(promotion => {

                let expiryText =
                    "No expiry";


                if (promotion.expirydate) {

                    expiryText =
                        new Date(
                            promotion.expirydate
                        ).toLocaleString();

                }


                const status =
                    promotion.active
                        ? "Active"
                        : "Inactive";


                return `

                    <div class="admin-list-item">

                        <div class="admin-list-info">

                            <h3>
                                ${escapeHtml(
                                    promotion.code
                                )}
                            </h3>

                            <p>
                                Discount:
                                ${Number(
                                    promotion.discountpercentage
                                ).toFixed(2)}%
                            </p>

                            <p>
                                Status:
                                ${status}
                            </p>

                            <p>
                                Expiry:
                                ${escapeHtml(
                                    expiryText
                                )}
                            </p>

                        </div>


                        <div class="admin-list-actions">

                            <button
                                type="button"
                                class="secondary-button"
                                onclick="editPromotion(${promotion.promotionid})"
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                class="danger-button"
                                onclick="deletePromotion(${promotion.promotionid})"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                `;

            }).join("")}

        </div>
    `;

}


function openPromotionModal() {

    editingPromotionId = null;


    getElement(
        "promotion-form"
    ).reset();


    getElement(
        "promotion-id"
    ).value = "";


    getElement(
        "promotion-active"
    ).value =
        "true";


    getElement(
        "promotion-modal-title"
    ).textContent =
        "Add Promotion";


    getElement(
        "promotion-modal"
    ).classList.add("active");

}


function editPromotion(promotionId) {

    const promotion =
        promotions.find(
            item =>
                Number(
                    item.promotionid
                ) ===
                Number(
                    promotionId
                )
        );


    if (!promotion) {
        return;
    }


    editingPromotionId =
        promotion.promotionid;


    getElement(
        "promotion-id"
    ).value =
        promotion.promotionid;


    getElement(
        "promotion-code"
    ).value =
        promotion.code || "";


    getElement(
        "promotion-discount"
    ).value =
        promotion.discountpercentage || "";


    getElement(
        "promotion-active"
    ).value =
        String(
            promotion.active !== false
        );


    const expiryInput =
        getElement(
            "promotion-expiry"
        );


    if (promotion.expirydate) {

        const date =
            new Date(
                promotion.expirydate
            );


        const localDate =
            new Date(
                date.getTime() -
                date.getTimezoneOffset() *
                60000
            );


        expiryInput.value =
            localDate
                .toISOString()
                .slice(0, 16);

    } else {

        expiryInput.value = "";

    }


    getElement(
        "promotion-modal-title"
    ).textContent =
        "Edit Promotion";


    getElement(
        "promotion-modal"
    ).classList.add("active");

}


async function deletePromotion(
    promotionId
) {

    const promotion =
        promotions.find(
            item =>
                Number(
                    item.promotionid
                ) ===
                Number(
                    promotionId
                )
        );


    if (!promotion) {
        return;
    }


    const confirmed =
        confirm(
            `Delete promotion "${promotion.code}"?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiRequest(
            `/promotions/${promotionId}`,
            {
                method: "DELETE"
            }
        );


        showToast(
            "Promotion deleted successfully."
        );


        await loadPromotions();

    } catch (error) {

        console.error(error);

        showToast(
            error.message,
            "error"
        );

    }

}


getElement(
    "promotion-form"
).addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const expiryValue =
            getElement(
                "promotion-expiry"
            ).value;


        const promotionData = {

            code:
                getElement(
                    "promotion-code"
                )
                .value
                .trim()
                .toUpperCase(),

            discountpercentage:
                Number(
                    getElement(
                        "promotion-discount"
                    ).value
                ),

            active:
                getElement(
                    "promotion-active"
                ).value === "true",

            expirydate:
                expiryValue
                    ? new Date(
                        expiryValue
                    ).toISOString()
                    : null

        };


        try {

            if (editingPromotionId) {

                await apiRequest(
                    `/promotions/${editingPromotionId}`,
                    {
                        method: "PUT",
                        body:
                            JSON.stringify(
                                promotionData
                            )
                    }
                );


                showToast(
                    "Promotion updated successfully."
                );

            } else {

                await apiRequest(
                    "/promotions",
                    {
                        method: "POST",
                        body:
                            JSON.stringify(
                                promotionData
                            )
                    }
                );


                showToast(
                    "Promotion added successfully."
                );

            }


            closePromotionModal();

            await loadPromotions();

        } catch (error) {

            console.error(error);

            showToast(
                error.message,
                "error"
            );

        }

    }
);


// ========================================================
// MODAL CONTROLS
// ========================================================

function closeActivityModal() {

    getElement(
        "activity-modal"
    ).classList.remove("active");

}


function closeLocationModal() {

    getElement(
        "location-modal"
    ).classList.remove("active");

}


function closeHotelModal() {

    getElement(
        "hotel-modal"
    ).classList.remove("active");

}


function closePromotionModal() {

    getElement(
        "promotion-modal"
    ).classList.remove("active");

}


// ========================================================
// MODAL BUTTON EVENTS
// ========================================================

getElement(
    "add-activity-button"
).addEventListener(
    "click",
    openActivityModal
);


getElement(
    "add-location-button"
).addEventListener(
    "click",
    openLocationModal
);


getElement(
    "add-hotel-button"
).addEventListener(
    "click",
    openHotelModal
);


getElement(
    "add-promotion-button"
).addEventListener(
    "click",
    openPromotionModal
);


getElement(
    "close-activity-modal"
).addEventListener(
    "click",
    closeActivityModal
);


getElement(
    "cancel-activity-button"
).addEventListener(
    "click",
    closeActivityModal
);


getElement(
    "close-location-modal"
).addEventListener(
    "click",
    closeLocationModal
);


getElement(
    "cancel-location-button"
).addEventListener(
    "click",
    closeLocationModal
);


getElement(
    "close-hotel-modal"
).addEventListener(
    "click",
    closeHotelModal
);


getElement(
    "cancel-hotel-button"
).addEventListener(
    "click",
    closeHotelModal
);


getElement(
    "close-promotion-modal"
).addEventListener(
    "click",
    closePromotionModal
);


getElement(
    "cancel-promotion-button"
).addEventListener(
    "click",
    closePromotionModal
);


// ========================================================
// CLOSE MODALS WHEN CLICKING OUTSIDE
// ========================================================

document
    .querySelectorAll(".modal")
    .forEach(modal => {

        modal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    modal
                ) {

                    modal.classList.remove(
                        "active"
                    );

                }

            }
        );

    });


// ========================================================
// INITIALISE
// ========================================================

async function initialiseAdmin() {

    try {

        await Promise.all([
            loadCategories(),
            loadLocations(),
            loadActivities(),
            loadHotels(),
            loadPromotions()
        ]);

        updateCounts();

    } catch (error) {

        console.error(
            "Admin initialisation error:",
            error
        );

    }

}


initialiseAdmin();
