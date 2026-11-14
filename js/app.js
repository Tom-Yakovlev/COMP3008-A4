import {
    appState,
    updateVehicle,
    updateLocation,
    updateCurrentView,
    updateSelectedParkingLot,
    updateWalletBalance,
    updateParkingSession
} from "./state.js";

import {
    parkingLocations,
    getParkingLocation,
    parkingLots,
    getParkingLot
} from "./parkingData.js";

import {
    loadPreferences,
    savePreferences,
    loadWalletBalance,
    saveWalletBalance
} from "./storage.js";

import {
    getOttawaNow,
    timeToMinutes,
    minutesToTime,
    formatTime,
    formatCurrency,
    formatDuration,
    getVisitorAvailability,
    getEndTimeLimits,
    getDefaultEndTime,
    calculateParkingQuote
} from "./parkingSession.js";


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

// Map zoom and pan elements
const mapContent =
    document.getElementById("map-content");
const zoomInButton =
    document.getElementById("map-zoom-in");
const zoomOutButton =
    document.getElementById("map-zoom-out");
const resetMapButton =
    document.getElementById("map-reset-zoom");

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

const MAP_WIDTH = 1150;
const MAP_HEIGHT = 2100;
const MIN_MAP_ZOOM = 1;
const MAX_MAP_ZOOM = 3;
const MAP_ZOOM_STEP = 0.25;
let mapZoom = 1;
let mapPanX = 0;
let mapPanY = 0;
let mapDragState = null;
let suppressNextMapClick = false;


const menuToggle = document.getElementById("menu-toggle");
const appMenu = document.getElementById("app-menu");
const menuHome = document.getElementById("menu-home");


// Set Time View elements

const setTimeView =
    document.getElementById("set-time-view");
const chosenVehicle =
    document.getElementById("chosen-vehicle");
const chosenLot =
    document.getElementById("chosen-lot");
const chosenLotRate =
    document.getElementById("chosen-lot-rate");
const currentTimeDisplay =
    document.getElementById("current-time-display");
const parkingEndTime =
    document.getElementById("parking-end-time");
const parkingTimeError =
    document.getElementById("parking-time-error");
const parkingRateError =
    document.getElementById("parking-rate-error");
const parkingDuration =
    document.getElementById("parking-duration");
const parkingCostNote =
    document.getElementById("parking-cost-note");
const walletBalanceDisplay =
    document.getElementById("wallet-balance-display");
const sessionCostDisplay =
    document.getElementById("session-cost-display");
const discountCode =
    document.getElementById("discount-code");
const discountCodeError =
    document.getElementById("discount-code-error");
const applyDiscountButton =
    document.getElementById("apply-discount-button");
const walletPaymentRadio =
    document.getElementById("wallet-payment");
const cardPaymentRadio =
    document.getElementById("card-payment");
const applyWalletCredits =
    document.getElementById("apply-wallet-credits");
const paymentBreakdown =
    document.getElementById("payment-breakdown");
const paymentMethodError =
    document.getElementById("payment-method-error");
const confirmPaymentButton =
    document.getElementById("confirm-payment-button");


// Dialog elements

const paymentConfirmationDialog =
    document.getElementById("payment-confirmation-dialog");
const paymentConfirmationSummary =
    document.getElementById("payment-confirmation-summary");
const cancelPaymentButton =
    document.getElementById("cancel-payment-button");
const payNowButton =
    document.getElementById("pay-now-button");
const paymentSuccessDialog =
    document.getElementById("payment-success-dialog");
const paymentSuccessDetails =
    document.getElementById("payment-success-details");
const remainingWalletBalance =
    document.getElementById("remaining-wallet-balance");
const returnHomeButton =
    document.getElementById("return-home-button");


// Restore saved wallet balance
const walletLoadResult = loadWalletBalance();
if (walletLoadResult.ok) {
    updateWalletBalance(walletLoadResult.value);
}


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


function clampMapPan() {
    // calculate how far the map can move without exposing empty space.
    const maxPanX =
        MAP_WIDTH * (mapZoom - 1) / 2;
    const maxPanY =
        MAP_HEIGHT * (mapZoom - 1) / 2;

    mapPanX = Math.max(
        -maxPanX,
        Math.min(maxPanX, mapPanX)
    );

    mapPanY = Math.max(
        -maxPanY,
        Math.min(maxPanY, mapPanY)
    );
}


function applyMapTransform() {

    clampMapPan();

    const centerX = MAP_WIDTH / 2;
    const centerY = MAP_HEIGHT / 2;

    mapContent.setAttribute(
        "transform",
        `
            translate(${mapPanX} ${mapPanY})
            translate(${centerX} ${centerY})
            scale(${mapZoom})
            translate(${-centerX} ${-centerY})
        `
    );

    mapViewport.classList.toggle(
        "is-zoomed",
        mapZoom > MIN_MAP_ZOOM
    );

    zoomInButton.disabled =
        mapZoom >= MAX_MAP_ZOOM;
    zoomOutButton.disabled =
        mapZoom <= MIN_MAP_ZOOM;
}


function zoomMap(direction) {
    mapZoom = Math.max(
        MIN_MAP_ZOOM,
        Math.min(
            MAX_MAP_ZOOM,
            mapZoom + direction * MAP_ZOOM_STEP
        )
    );
    applyMapTransform();
}

function resetMapZoom() {
    mapZoom = MIN_MAP_ZOOM;
    mapPanX = 0;
    mapPanY = 0;
    applyMapTransform();
}

zoomInButton.addEventListener(
    "click",
    function() {
        zoomMap(1);
    }
);

zoomOutButton.addEventListener(
    "click",
    function() {
        zoomMap(-1);
    }
);

resetMapButton.addEventListener(
    "click",
    resetMapZoom
);



// Map drag / pan functionality

function getMapPointerPosition(event) {
    // convert: browser screen coordinates -> SVG coordinates
    
    const point = parkingMapSvg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const screenMatrix =
        parkingMapSvg.getScreenCTM();

    if (!screenMatrix) {
        return null;
    }
    return point.matrixTransform(
        screenMatrix.inverse()
    );
}

parkingMapSvg.addEventListener(
    "pointerdown",
    function(event) {
        if (
            event.pointerType === "mouse" &&
            event.button !== 0
        ) {
            return;
        }

        if (mapZoom <= MIN_MAP_ZOOM) {
            return;
        }

        const position =
            getMapPointerPosition(event);

        if (!position) {
            return;
        }

        mapDragState = {
            pointerId: event.pointerId,
            startX: position.x,
            startY: position.y,
            startPanX: mapPanX,
            startPanY: mapPanY,
            moved: false
        };

        //parkingMapSvg.setPointerCapture(
        //    event.pointerId
        //);

        // ^ we shouldn't capture pointer immediately when the user presses a marker - can interfere with selecting the marker
    }
);


parkingMapSvg.addEventListener(
    "pointermove",
    function(event) {
        if (
            !mapDragState ||
            event.pointerId !== mapDragState.pointerId
        ) {
            return;
        }

        const position =
            getMapPointerPosition(event);

        if (!position) {
            return;
        }

        const deltaX =
            position.x - mapDragState.startX;
        const deltaY =
            position.y - mapDragState.startY;

        // require movement above threshold to start dragging; avoid accidental dragging
        if (
            !mapDragState.moved &&
            Math.hypot(deltaX, deltaY) < 4
        ) {
            return;
        }

        mapDragState.moved = true;

        if (!parkingMapSvg.hasPointerCapture(event.pointerId)) {
            parkingMapSvg.setPointerCapture(
                event.pointerId
            );
        }
        mapViewport.classList.add(
            "is-dragging"
        );

        mapPanX =
            mapDragState.startPanX + deltaX;
        mapPanY =
            mapDragState.startPanY + deltaY;

        applyMapTransform();
    }
);


function endMapDragging(event) {
    if (
        !mapDragState ||
        event.pointerId !== mapDragState.pointerId
    ) {
        return;
    }

    const wasDragged =
        mapDragState.moved;
    
    mapDragState = null;

    mapViewport.classList.remove(
        "is-dragging"
    );

    if (wasDragged) {
        suppressNextMapClick = true;
        window.setTimeout(function() {
            suppressNextMapClick = false;
        }, 0);
    }

    if (
        parkingMapSvg.hasPointerCapture(event.pointerId)
    ) {
        parkingMapSvg.releasePointerCapture(
            event.pointerId
        );
    }
}

parkingMapSvg.addEventListener(
    "pointerup",
    endMapDragging
);

parkingMapSvg.addEventListener(
    "pointercancel",
    endMapDragging
);

// end click on marker doesn't trigger map click event
parkingMapSvg.addEventListener(
    "click",
    function(event) {
        if (suppressNextMapClick) {
            event.preventDefault();
            event.stopPropagation();
            suppressNextMapClick = false;
        }
    },
    true
);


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

    if (selectedLot.maxSessionCharge !== null) {
        maxCharge.textContent =
            new Intl.NumberFormat("en-CA", {
                style: "currency",
                currency: "CAD"
            }).format(selectedLot.maxSessionCharge);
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


chooseLotButton.addEventListener(
    "click",
    openSetTimeView
);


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


let currentParkingQuote = null;

function updateWalletDisplay() {
    walletBalanceDisplay.textContent =
        formatCurrency(
            Math.round(appState.walletBalance * 100)
        );
}

function updateParkingQuote() {
    const selectedLot =
        getParkingLot(appState.selectedParkingLotId);

    if (!selectedLot) {
        return;
    }

    const now = getOttawaNow();
    currentTimeDisplay.textContent = now.display;
    const limits = getEndTimeLimits(selectedLot, now);
    parkingEndTime.disabled = !limits.isOpen;

    if (limits.isOpen) {
        parkingEndTime.min = limits.min;
        parkingEndTime.max = limits.max;

    } else {
        parkingEndTime.removeAttribute("min");
        parkingEndTime.removeAttribute("max");
    }

    currentParkingQuote = calculateParkingQuote(
        selectedLot,
        parkingEndTime.value,
        now
    );

    const quote = currentParkingQuote;

    parkingDuration.textContent =
        formatDuration(quote.durationMinutes);

    sessionCostDisplay.textContent =
        quote.costCents === null
            ? "Unavailable"
            : formatCurrency(quote.costCents);

    parkingCostNote.textContent = quote.wasCapped
        ? "Maximum session charge applied."
        : "";

    parkingTimeError.textContent =
        quote.errors.time;

    parkingEndTime.setAttribute(
        "aria-invalid",
        String(Boolean(quote.errors.time))
    );

    parkingRateError.textContent =
        quote.errors.rate;

    confirmPaymentButton.textContent =
        quote.costCents === null
            ? "Confirm —"
            : `Confirm ${formatCurrency(quote.costCents)}`;

    updateParkingSession({
        endTime: parkingEndTime.value,
        durationMinutes: quote.durationMinutes,
        sessionCostCents: quote.costCents
    });

    updatePaymentBreakdown();
}


function updatePaymentBreakdown() {
    // provides live feedback about how the wallet and credit card will contribute to the payment

    const costCents =
        currentParkingQuote?.costCents;

    if (costCents === null || costCents === undefined) {
        paymentBreakdown.textContent = "";
        return;
    }

    const walletBalanceCents = Math.round(
        appState.walletBalance * 100
    );


    if (walletPaymentRadio.checked) {
        applyWalletCredits.disabled = true;
        applyWalletCredits.checked = false;
        paymentBreakdown.textContent =
            costCents > walletBalanceCents
                ? "Insufficient wallet balance. Select Credit Card to continue."
                : `Entire payment of ${formatCurrency(costCents)} will be deducted from your wallet.`;
        return;
    }

    applyWalletCredits.disabled = false; // paying by credit card, so wallet credits can be applied if desired

    if (applyWalletCredits.checked) {
        const walletContribution = Math.min(
            walletBalanceCents,
            costCents
        );

        const cardCharge =
            costCents - walletContribution;
        paymentBreakdown.textContent =
            `Wallet: ${formatCurrency(walletContribution)} | ` +
            `Credit Card: ${formatCurrency(cardCharge)}`;

    } else {
        paymentBreakdown.textContent =
            `Credit Card: ${formatCurrency(costCents)}`;
    }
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

    mapViewport.classList.remove("has-open-panel");

    resetMapZoom();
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
    setTimeView.hidden = true;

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

mapBackButton.addEventListener(
    "click",
    function() {

        if (
            appState.currentView === "set-parking-time"
        ) {
            setTimeView.hidden = true;
            parkingMapView.hidden = false;
            updateCurrentView("parking-map");
            mapBackButton.setAttribute(
                "aria-label",
                "Back to Home"
            );

        } else {
            showHome();
        }
    }
);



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

function openSetTimeView() {

    const selectedLot =
        getParkingLot(appState.selectedParkingLotId);

    if (!selectedLot) {
        return;
    }

    chosenVehicle.textContent =
        `${appState.vehicle.licensePlate} ${appState.vehicle.makeModel}`;

    chosenLot.textContent =
        `Chosen Lot: ${selectedLot.id}`;

    chosenLotRate.textContent =
        Number.isFinite(selectedLot.hourlyRate)
            ? `${formatCurrency(Math.round(selectedLot.hourlyRate * 100))}/hr`
            : "Rate unavailable";

    walletPaymentRadio.checked =
        appState.parkingSession.paymentMethod === "wallet";
    cardPaymentRadio.checked =
        appState.parkingSession.paymentMethod === "card";
    applyWalletCredits.checked =
        appState.parkingSession.applyWalletCredits;

    applyWalletCredits.disabled =
        walletPaymentRadio.checked;

    updateWalletDisplay();

    const now = getOttawaNow();
    const limits = getEndTimeLimits(selectedLot, now);

    if (limits.isOpen) {
        parkingEndTime.min = limits.min;
        parkingEndTime.max = limits.max;
        parkingEndTime.disabled = false;

        const savedEndTime =
            appState.parkingSession.endTime;
        const savedMinute =
            timeToMinutes(savedEndTime);
        const minimumMinute =
            timeToMinutes(limits.min);
        const maximumMinute =
            timeToMinutes(limits.max);

        if (
            savedMinute !== null &&
            savedMinute >= minimumMinute &&
            savedMinute <= maximumMinute
        ) {
            parkingEndTime.value = savedEndTime;

        } else {
            parkingEndTime.value =
                getDefaultEndTime(selectedLot, now);
        }

    } else {
        parkingEndTime.value = "";
        parkingEndTime.disabled = true;
        parkingTimeError.textContent =
            limits.message;
    }

    discountCode.value = "";
    discountCodeError.textContent = "";
    paymentMethodError.textContent = "";
    parkingRateError.textContent = "";
    parkingCostNote.textContent = "";

    parkingMapView.hidden = true;
    setTimeView.hidden = false;

    updateCurrentView("set-parking-time");

    mapBackButton.hidden = false;

    mapBackButton.setAttribute(
        "aria-label",
        "Back to Parking Map"
    );

    updateParkingQuote();
}

function refreshParkingTimeView() {
    if (
        appState.currentView !== "set-parking-time"
    ) {
        return;
    }
    updateParkingQuote();
}

setInterval(
    // check current time every second; duration and estimated cost remain current
    refreshParkingTimeView,
    1000
);


walletPaymentRadio.addEventListener(
    "change",
    function() {
        updateParkingSession({
            paymentMethod: "wallet",
            applyWalletCredits: false
        });
        paymentMethodError.textContent = "";
        updatePaymentBreakdown();
    }
);

cardPaymentRadio.addEventListener(
    "change",
    function() {
        applyWalletCredits.disabled = false;
        applyWalletCredits.checked = true;
        updateParkingSession({
            paymentMethod: "card",
            applyWalletCredits: true
        });
        paymentMethodError.textContent = "";
        updatePaymentBreakdown();
    }
);

applyWalletCredits.addEventListener(
    "change",
    function() {
        updateParkingSession({
            applyWalletCredits:
                applyWalletCredits.checked
        });
        updatePaymentBreakdown();
    }
);

parkingEndTime.addEventListener(
    "input",
    updateParkingQuote
);

parkingEndTime.addEventListener(
    "change",
    updateParkingQuote
);


// TODO: Do we need to implement a Discount Code feature?
// Temporary: show message - not available in this demo
applyDiscountButton.addEventListener(
    "click",
    function() {
        const code = discountCode.value.trim();

        if (!code) {
            discountCodeError.textContent =
                "Please enter a discount code.";
            return;
        }
        discountCodeError.textContent =
            "This discount code is not available in the current demonstration.";
        discountCode.setAttribute(
            "aria-invalid",
            "true"
        );
    }
);

discountCode.addEventListener(
    "input",
    function() {
        discountCodeError.textContent = "";
        discountCode.removeAttribute("aria-invalid");
    }
);


function validateParkingPayment() {

    updateParkingQuote();

    let valid = true;
    const quote = currentParkingQuote;
    const walletBalanceCents = Math.round(
        appState.walletBalance * 100
    );

    if (quote.errors.time) {
        valid = false;
        parkingEndTime.focus();
    }

    if (quote.errors.rate) {
        valid = false;
    }

    // TODO: Implement discount code validation if the feature is added
    if (discountCode.value.trim() !== "") {
        discountCodeError.textContent =
            "Please remove the unrecognized discount code before continuing.";
        discountCode.setAttribute(
            "aria-invalid",
            "true"
        );
        valid = false;
    }

    if (
        walletPaymentRadio.checked &&
        quote.costCents !== null &&
        walletBalanceCents < quote.costCents
    ) {
        paymentMethodError.textContent =
            "Your wallet balance is insufficient. Please select Credit Card or reduce your parking duration.";
        valid = false;

    } else {
        paymentMethodError.textContent = "";
    }

    if (quote.costCents === null) {
        valid = false;
    }

    return valid;
}


confirmPaymentButton.addEventListener(
    "click",
    function() {
        if (!validateParkingPayment()) {
            return;
        }

        const selectedLot =
            getParkingLot(appState.selectedParkingLotId);

        const paymentMethod =
            walletPaymentRadio.checked
                ? "Wallet"
                : "Credit Card";

        paymentConfirmationSummary.textContent =
            `Vehicle: ${appState.vehicle.licensePlate} ${appState.vehicle.makeModel}\n` +
            `Parking Lot: ${selectedLot.id}\n` +
            `Parking Until: ${formatTime(parkingEndTime.value)}\n` +
            `Duration: ${formatDuration(currentParkingQuote.durationMinutes)}\n` +
            `Total Cost: ${formatCurrency(currentParkingQuote.costCents)}\n` +
            `Payment Method: ${paymentMethod}`;

        paymentConfirmationDialog.showModal();

        cancelPaymentButton.focus();
    }
);


function cancelPaymentConfirmation() {
    paymentConfirmationDialog.close();
    parkingEndTime.focus();
}


cancelPaymentButton.addEventListener( // supports ESC key to close the confirmation dialog
    "click",
    cancelPaymentConfirmation
);

paymentConfirmationDialog.addEventListener(
    "cancel",
    function(event) {
        event.preventDefault();
        cancelPaymentConfirmation();
    }
);


function processPayment() {

    if (!validateParkingPayment()) {
        paymentConfirmationDialog.close();
        return;
    }

    const costCents =
        currentParkingQuote.costCents;

    const walletBalanceCents = Math.round(
        appState.walletBalance * 100
    );

    let walletContribution = 0;
    let cardCharge = 0;

    if (walletPaymentRadio.checked) {
        walletContribution = costCents;
    }


    else { // c-card payment
        if (applyWalletCredits.checked) {
            walletContribution = Math.min(
                walletBalanceCents,
                costCents
            );
        }

        cardCharge =
            costCents - walletContribution;
    }

    const newWalletBalanceCents =
        walletBalanceCents - walletContribution;
    const newWalletBalance =
        newWalletBalanceCents / 100;

    if (walletContribution > 0) {
        const saveResult = saveWalletBalance(
            newWalletBalance
        );

        if (!saveResult.ok) {
            paymentConfirmationDialog.close();
            paymentMethodError.textContent =
                "Your wallet transaction could not be saved. No payment was processed. Please try again.";
            return;
        }
    }
    updateWalletBalance(newWalletBalance);
    updateWalletDisplay();

    const selectedLot =
        getParkingLot(appState.selectedParkingLotId);

    paymentSuccessDetails.textContent =
        `Parking Lot: ${selectedLot.id}\n` +
        `Session Total: ${formatCurrency(costCents)}\n` +
        `Wallet Used: ${formatCurrency(walletContribution)}\n` +
        `Credit Card Charged: ${formatCurrency(cardCharge)}`;

    remainingWalletBalance.textContent =
        formatCurrency(newWalletBalanceCents);

    paymentConfirmationDialog.close();
    paymentSuccessDialog.showModal();
}

payNowButton.addEventListener(
    "click",
    processPayment
);

returnHomeButton.addEventListener(
    "click",
    function() {
        paymentSuccessDialog.close();
        showHome();
    }
);