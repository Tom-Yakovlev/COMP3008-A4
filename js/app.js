import {
    appState,
    updateVehicle,
    updateLocation,
    updateCurrentView
} from "./state.js";

import {
    parkingLocations,
    getParkingLocation
} from "./parkingData.js";

import {
    loadPreferences,
    savePreferences
} from "./storage.js";

const homeForm = document.getElementById("home-form");

const homeView = document.getElementById("home-view");
const parkingMapView = document.getElementById("parking-map-view");

const plateInput = document.getElementById("license-plate");
const modelInput = document.getElementById("vehicle-model");
const locationSelect = document.getElementById("parking-location");

const plateError = document.getElementById("plate-error");
const modelError = document.getElementById("model-error");
const locationError = document.getElementById("location-error");

const formStatus = document.getElementById("form-status");

const mapHeading = document.getElementById("parking-map-heading");
const mapVehicleSummary = document.getElementById("map-vehicle-summary");
const mapLocationSummary = document.getElementById("map-location-summary");
const mapStorageStatus = document.getElementById("map-storage-status");

const backHomeButton = document.getElementById("back-home-button");

const menuToggle = document.getElementById("menu-toggle");
const appMenu = document.getElementById("app-menu");
const menuHome = document.getElementById("menu-home");


parkingLocations.forEach(location => {

    const option = document.createElement("option");

    option.value = location.id;

    option.textContent =
        `${location.name} — ${location.city}`;

    locationSelect.appendChild(option);

});


/* RESTORE SAVED PREFERENCES */

const loadResult = loadPreferences();

if (loadResult.ok && loadResult.value) {

    const saved = loadResult.value;

    if (
        typeof saved.vehicle?.licensePlate === "string" &&
        typeof saved.vehicle?.makeModel === "string"
    ) {

        plateInput.value = saved.vehicle.licensePlate;
        modelInput.value = saved.vehicle.makeModel;

        updateVehicle(saved.vehicle);

    }

    if (
        parkingLocations.some(
            location => location.id === saved.locationId
        )
    ) {

        locationSelect.value = saved.locationId;

        updateLocation(saved.locationId);

    }

} else if (!loadResult.ok) {

    formStatus.textContent =
        "Previous vehicle information could not be loaded. Please enter it again.";

}


// Input Validation and Error Handling

function showFieldError(input, errorElement, message) {

    errorElement.textContent = message;

    input.setAttribute(
        "aria-invalid",
        message ? "true" : "false"
    );

}


function clearErrors() {

    showFieldError(plateInput, plateError, "");

    showFieldError(modelInput, modelError, "");

    showFieldError(locationSelect, locationError, "");

    formStatus.textContent = "";

}


function validateForm(plate, model, locationId) {

    let valid = true;

    if (!plate) {

        showFieldError(
            plateInput,
            plateError,
            "Please enter your license plate."
        );

        valid = false;

    }

    if (!model) {

        showFieldError(
            modelInput,
            modelError,
            "Please enter your vehicle's make and model."
        );

        valid = false;

    }

    if (
        !parkingLocations.some(
            location => location.id === locationId
        )
    ) {

        showFieldError(
            locationSelect,
            locationError,
            "Please select a parking location."
        );

        valid = false;

    }

    return valid;

}


// HOME form submission handler

homeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    clearErrors();

    const vehicle = {

        licensePlate: plateInput.value.trim().toUpperCase(),

        makeModel: modelInput.value.trim()

    };

    const locationId = locationSelect.value;


    if (!validateForm(
        vehicle.licensePlate,
        vehicle.makeModel,
        locationId
    )) {

        formStatus.textContent =
            "Please correct the highlighted fields.";

        return;

    }


    updateVehicle(vehicle);

    updateLocation(locationId);


    const saveResult = savePreferences({

        vehicle: appState.vehicle,

        locationId: appState.locationId

    });


    const selectedLocation =
        getParkingLocation(appState.locationId);

    mapVehicleSummary.textContent =
        `Vehicle: ${appState.vehicle.licensePlate} ${appState.vehicle.makeModel}`;

    mapLocationSummary.textContent =
        `Location: ${selectedLocation.name}, ${selectedLocation.city}`;


    if (saveResult.ok) {

        mapStorageStatus.textContent =
            "Your vehicle information has been saved in this browser.";

    } else {

        mapStorageStatus.textContent =
            "Vehicle information could not be saved for next time. You can still continue.";

    }


    updateCurrentView("parking-map");

    homeView.hidden = true;

    parkingMapView.hidden = false;

    mapHeading.focus();

});



// Return to Home View

function showHome() {

    updateCurrentView("home");

    parkingMapView.hidden = true;

    homeView.hidden = false;

    appMenu.hidden = true;

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.setAttribute(
        "aria-label",
        "Open navigation menu"
    );

    plateInput.focus();

}


backHomeButton.addEventListener("click", showHome);

menuHome.addEventListener("click", showHome);


// nav menu toggle button

menuToggle.addEventListener("click", function() {

    const menuIsOpen =
        menuToggle.getAttribute("aria-expanded") === "true";

    appMenu.hidden = menuIsOpen;

    menuToggle.setAttribute(
        "aria-expanded",
        String(!menuIsOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        menuIsOpen ? "Open navigation menu" : "Close navigation menu"
    );

});


document.addEventListener("keydown", function(event) {

    if (event.key === "Escape" && !appMenu.hidden) {

        appMenu.hidden = true;

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.focus();

    }

});