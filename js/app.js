import {
    appState,
    updateVehicle,
    updateLocation,
    updateCurrentView,
    updateSelectedParkingLot
} from "./state.js";

import {
    parkingLocations,
    getParkingLocation,
    parkingLots,
    getParkingLot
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


// Parking Map elements
const parkingMapSvg =
    document.getElementById("parking-map-svg");
const parkingMarkersGroup =
    document.getElementById("parking-markers");
const mapStorageStatus =
    document.getElementById("map-storage-status");
const mapBackButton =
    document.getElementById("map-back-button");


const mapViewport =
    document.querySelector(".map-viewport");

// Lot Information elements    
const lotInfoPanel =
    document.getElementById("lot-info-panel");
const lotInfoBadge =
    document.getElementById("lot-info-badge");
const lotInfoTitle =
    document.getElementById("lot-info-title");

const occupancyText =
    document.getElementById("occupancy-text");
const occupancyBar =
    document.getElementById("occupancy-bar");
const occupancyFill =
    document.getElementById("occupancy-fill");

const hourlyRate =
    document.getElementById("lot-hourly-rate");
const visitorHours =
    document.getElementById("lot-visitor-hours");
const permitHoursRow =
    document.getElementById("permit-hours-row");
const permitHours =
    document.getElementById("lot-permit-hours");
const maxChargeRow =
    document.getElementById("max-charge-row");
const maxCharge =
    document.getElementById("lot-max-charge");

const lotActionStatus =
    document.getElementById("lot-action-status");
const closeLotInfoButton =
    document.getElementById("close-lot-info");

const chooseLotButton =
    document.getElementById("choose-lot-button");
const compareLotsButton =
    document.getElementById("compare-lots-button");

let lastSelectedMarker = null;


const menuToggle = document.getElementById("menu-toggle");
const appMenu = document.getElementById("app-menu");
const menuHome = document.getElementById("menu-home");


// generate parking lot markers on the map

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

function createSvgElement(tagName, attributes) {
    const element = document.createElementNS(
        SVG_NAMESPACE,
        tagName
    );

    Object.entries(attributes).forEach(([name, value]) => {
        element.setAttribute(name, value);
    });

    return element;
}


function renderParkingMarkers() {
    parkingMarkersGroup.replaceChildren();

    parkingLots.forEach(lot => {
        const marker = createSvgElement("g", {
            class: "parking-marker",
            role: "button",
            tabindex: "0",
            "aria-label": `Select parking lot ${lot.id}`,
            "aria-pressed": "false",
            "data-lot-id": lot.id
        });


        // Larger invisible clickable area
        const hitArea = createSvgElement("circle", {
            cx: lot.x,
            cy: lot.y,
            r: 56,
            class: "marker-hit"
        });

        // Visible white circular marker
        const circle = createSvgElement("circle", {
            cx: lot.x,
            cy: lot.y,
            r: 40,
            class: "marker-dot"
        });

        // Parking lot label
        const label = createSvgElement("text", {

            x: lot.x,
            y: lot.y,
            class: "marker-label"
        });

        label.textContent = lot.id;

        marker.append(hitArea, circle, label);

        marker.addEventListener("click", function() {
            selectParkingLot(lot.id, marker);
        });

        marker.addEventListener("keydown", function(event) {
            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();

                selectParkingLot(lot.id, marker);
            }
        });

        parkingMarkersGroup.appendChild(marker);
    });
}




function selectParkingLot(lotId, marker) {

    const selectedLot = getParkingLot(lotId);

    if (!selectedLot) {
        return;
    }

    updateSelectedParkingLot(lotId);

    const markers =
        parkingMarkersGroup.querySelectorAll(".parking-marker");

    markers.forEach(currentMarker => {

        const isSelected =
            currentMarker.dataset.lotId === lotId;

        currentMarker.classList.toggle(
            "is-selected",
            isSelected
        );

        currentMarker.setAttribute(
            "aria-pressed",
            String(isSelected)
        );

    });

    lotInfoBadge.textContent = selectedLot.id;

    lotInfoTitle.textContent = selectedLot.name
        ? `${selectedLot.id} (${selectedLot.name})`
        : selectedLot.id;

    if (
        Number.isFinite(selectedLot.occupiedSpaces) &&
        Number.isFinite(selectedLot.totalSpaces) &&
        selectedLot.totalSpaces > 0
    ) {

        const occupancyPercentage = Math.min(
            100,
            Math.max(
                0,
                (selectedLot.occupiedSpaces /
                    selectedLot.totalSpaces) * 100
            )
        );

        occupancyText.textContent =
            `${selectedLot.occupiedSpaces} out of ` +
            `${selectedLot.totalSpaces} spaces occupied`;

        occupancyBar.hidden = false;

        occupancyBar.setAttribute(
            "aria-valuenow",
            occupancyPercentage.toFixed(1)
        );

        occupancyFill.style.width =
            `${occupancyPercentage}%`;

    } else {

        occupancyText.textContent =
            "Occupancy information not available.";

        occupancyBar.hidden = true;

        occupancyFill.style.width = "0%";

    }

    hourlyRate.textContent =
        Number.isFinite(selectedLot.hourlyRate)
            ? `$${selectedLot.hourlyRate.toFixed(2)}/hour`
            : "Not provided";

    visitorHours.textContent =
        selectedLot.visitorHours || "Not provided";

    if (selectedLot.permitHours) {

        permitHours.textContent =
            selectedLot.permitHours;

        permitHoursRow.hidden = false;

    } else {

        permitHours.textContent = "";

        permitHoursRow.hidden = true;

    }

    if (selectedLot.maxCharge) {

        maxCharge.textContent =
            selectedLot.maxCharge;

        maxChargeRow.hidden = false;

    } else {

        maxCharge.textContent = "";

        maxChargeRow.hidden = true;

    }

    chooseLotButton.textContent =
        `Choose ${selectedLot.id}`;

    lotActionStatus.textContent = "";

    lastSelectedMarker = marker;

    lotInfoPanel.hidden = false;

    mapViewport.classList.add("has-open-panel");

    closeLotInfoButton.focus();

}


function closeLotInformation() {

    lotInfoPanel.hidden = true;

    mapViewport.classList.remove("has-open-panel"); // un-dim map

    if (lastSelectedMarker) {

        lastSelectedMarker.focus();

    }

}

closeLotInfoButton.addEventListener(
    "click",
    closeLotInformation
);

// Close lot information panel when clicking outside of it
document.addEventListener("click", function(event) {

    if (lotInfoPanel.hidden) {
        return;
    }

    const clickedElement = event.target;

    if (!(clickedElement instanceof Element)) {
        return;
    }

    if (lotInfoPanel.contains(clickedElement)) {
        return;
    }

    if (clickedElement.closest(".parking-marker")) {
        return;
    }

    closeLotInformation();

});



chooseLotButton.addEventListener("click", function() {

    const selectedLotId = appState.selectedParkingLotId;

    if (!selectedLotId) {
        return;
    }

    lotActionStatus.textContent =
        `${selectedLotId} selected. Parking time selection will be the next step.`;
});

// TODO: Implement lot comparison feature
compareLotsButton.addEventListener("click", function() {

    lotActionStatus.textContent =
        "Lot comparison will be implemented next.";
});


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


    // Show storage feedback
    if (saveResult.ok) {
        mapStorageStatus.textContent = "";
    } else {
        mapStorageStatus.textContent =
            "Vehicle information could not be saved for next time. (You can still continue)";
    }

    updateSelectedParkingLot(null);

    lotInfoPanel.hidden = true;

    renderParkingMarkers();


    updateCurrentView("parking-map");

    homeView.hidden = true;

    parkingMapView.hidden = false;

    mapBackButton.hidden = false;

    parkingMapSvg.setAttribute(
        "aria-label",
        `Carleton University parking map with ${parkingLots.length} parking lot markers`
    );

    const firstMarker =
        parkingMarkersGroup.querySelector(".parking-marker");

    if (firstMarker) {
        firstMarker.focus();
    }
});



// Return to Home View
function showHome() {
    updateCurrentView("home");
    parkingMapView.hidden = true;
    homeView.hidden = false;
    mapBackButton.hidden = true;
    lotInfoPanel.hidden = true;

    updateSelectedParkingLot(null);

    if (parkingMarkersGroup) {
        parkingMarkersGroup
            .querySelectorAll(".parking-marker")
            .forEach(marker => {
                marker.classList.remove("is-selected");
                marker.setAttribute(
                    "aria-pressed",
                    "false"
                );
            });
    }

    appMenu.hidden = true;

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    menuToggle.setAttribute(
        "aria-label",
        "Open navigation menu"
    );

    plateInput.focus();
}

mapBackButton.addEventListener("click", showHome);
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