export const appState = {

    currentView: "home",

    vehicle: {
        licensePlate: "",
        makeModel: ""
    },

    locationId: null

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