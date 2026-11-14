export const parkingLocations = [
    {
        id: "carleton-university",
        name: "Carleton University",
        city: "Ottawa"
    }
];

export function getParkingLocation(locationId) {
    return parkingLocations.find(
        location => location.id === locationId
    );
}


export const parkingLots = [
    // Coordinates for each parking lot
    // Given the map image dimensions : 1150 x 2100
    { id: "P1", x: 140, y: 1745 },
    { id: "P2", x: 475, y: 1380 },
    { id: "P3", x: 855, y: 1220 },
    { id: "P4", x: 605, y: 1115 },
    { id: "P5", x: 770, y: 900 },
    { id: "P6", x: 300, y: 600 },
    { id: "P7", x: 525, y: 535 },
    { id: "P18", x: 450, y: 630 }
];

export function getParkingLot(lotId) {
    return parkingLots.find(
        lot => lot.id === lotId
    );
}