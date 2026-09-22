// Get all the slides
const slides = document.querySelectorAll(".slide");

// Get all the dots
const dots = document.querySelectorAll(".dot, .dot_active");

// Get destination heading
const destinationHeading = document.getElementById("dest_heading");

// Get destination description
const destinationDescription = document.getElementById("dest_descript");


// Destination information
const destinations = [
    {
        title: "DISCOVER BEAUTIFUL BEACHES",
        description: "Relax, explore and enjoy the beautiful coastline."
    },

    {
        title: "MODERN STADIUMS",
        description: "Where sport, adventure and the ocean meet."
    },

    {
        title: "CASINO",
        description: "Experience exciting entertainment, games and unforgettable nights."
    },

    {
        title: "HERMANUS",
        description: "A beautiful place to experience whales."
    },

    {
        title: "SAFARI",
        description: "Get closer to Africa's incredible wildlife."
    },

    {
        title: "BIG FIVE",
        description: "Come face to face with Africa's most iconic animals."
    },

    {
        title: "SKYDIVING",
        description: "Take your adventure to new heights."
    },

    {
        title: "HOT AIR BALLOON",
        description: "See the beauty of South Africa from above."
    },

    {
        title: "RHYTHM & UBUNTU",
        description: "Experience the energy of dance, community and togetherness."
    },

    {
        title: "ARTS AND TRADITION",
        description: "Discover vibrant patterns, traditional homes and a rich artistic heritage."
    },

    {
        title: "HIKING",
        description: "Explore breathtaking landscapes on foot."
    },

    {
        title: "GARDEN ROUTE",
        description: "Discover nature, adventure and beautiful scenery."
    },

    {
        title: "SOUTH AFRICAN CITIES",
        description: "Explore vibrant cities filled with culture, history and unforgettable experiences."
    }
];


// Keeps track of the current slide
let currentSlide = 0;


// Stores the automatic slideshow timer
let slideTimer;


// Function for changing the slide
function showSlide(number) {

    slides.forEach(function(slide) {

        slide.classList.remove("active");

    });


    dots.forEach(function(dot) {

        dot.classList.remove("dot_active");
        dot.classList.add("dot");

    });


    slides[number].classList.add("active");

    dots[number].classList.remove("dot");
    dots[number].classList.add("dot_active");

    destinationHeading.innerHTML = destinations[number].title;

    destinationDescription.innerHTML = destinations[number].description;

    currentSlide = number;
}


// Counter for the dots
let dotNumber = 0;


// Give every dot a click event
dots.forEach(function(dot) {

    let selectedDot = dotNumber;


    dot.addEventListener("click", function() {

        clearInterval(slideTimer);

        showSlide(selectedDot);

        startTimer();

    });


    dotNumber++;

});


// Function that starts the automatic slideshow
function startTimer() {

    slideTimer = setInterval(function() {

        currentSlide++;

        if (currentSlide >= slides.length) {

            currentSlide = 0;

        }

        showSlide(currentSlide);

    }, 5000);

}

// Start the slideshow
startTimer();