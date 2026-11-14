export const appState = {

    currentView: "home",

    vehicle: {
        licensePlate: "",
        makeModel: ""
    },

    locationId: null,
    selectedParkingLotId: null,

    walletBalance: 24.16,

    parkingSession: {
        endTime: "",
        durationMinutes: 0,
        sessionCostCents: null,
        paymentMethod: "wallet",
        applyWalletCredits: false
    }

};

export function updateVehicle(vehicle) {
    appState.vehicle = {
        licensePlate: vehicle.licensePlate,
        makeModel: vehicle.makeModel
    };
}

export function updateLocation(locationId) {
    appState.locationId = locationId;
}

export function updateCurrentView(viewName) {
    appState.currentView = viewName;
}

export function updateSelectedParkingLot(lotId) {
    appState.selectedParkingLotId = lotId;
}

export function updateWalletBalance(balance) {
    appState.walletBalance = balance;
}

export function updateParkingSession(updates) {
    Object.assign(
        appState.parkingSession,
        updates
    );
}