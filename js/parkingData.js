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