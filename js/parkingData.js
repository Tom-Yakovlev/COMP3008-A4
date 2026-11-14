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


const DEFAULT_VISITOR_HOURS =
    "4:00pm to 10:30pm Mon-Fri. Permit parking otherwise.";

const DEFAULT_MAX_CHARGE =
    "$18.00 on weekdays and $6 on weekends.";


export const parkingLots = [

    {
        id: "P1",
        x: 140,
        y: 1745,
        name: "",
        occupiedSpaces: 59,
        totalSpaces: 138,
        hourlyRate: 5.00,
        visitorHours: "7:00am to 10:30pm Mon-Fri (4 hour maximum) and 7:00am to 10:30pm Weekend (No Maximum)",
        permitHours: null,
        maxCharge: "$20"
    },

    {
        id: "P2",
        x: 475,
        y: 1380,
        name: "",
        occupiedSpaces: 53,
        totalSpaces: 77,
        hourlyRate: 5.00,
        visitorHours: "7:00am to 10:30pm Mon-Fri (4 hour maximum) and 7:00am to 10:30pm Weekend (No Maximum)",
        permitHours: null,
        maxCharge: "$20"
    },

    {
        id: "P3",
        x: 855,
        y: 1220,
        name: "",
        occupiedSpaces: 9,
        totalSpaces: 116,
        hourlyRate: 5.00,
        visitorHours: "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",
        permitHours: "7:00am to 5:00pm Mon-Fri",
        maxCharge: null
    },

    {
        id: "P4",
        x: 605,
        y: 1115,
        name: "",
        occupiedSpaces: 7,
        totalSpaces: 91,
        hourlyRate: 5.00,
        visitorHours: "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",
        permitHours: "7:00am to 5:00pm Mon-Fri",
        maxCharge: null
    },

    {
        id: "P5",
        x: 770,
        y: 900,
        name: "HotSpot Lot 1005",
        occupiedSpaces: 211,
        totalSpaces: 604,
        hourlyRate: 5.00,
        visitorHours: "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",
        permitHours: "Permit parking otherwise.",
        maxCharge: "$15.00"
    },

    {
        id: "P6",
        x: 300,
        y: 600,
        name: "",
        occupiedSpaces: 301,
        totalSpaces: 518,
        hourlyRate: 5.00,
        visitorHours: "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",
        permitHours: "7:00am to 5:00pm Mon-Fri",
        maxCharge: null
    },

    {
        id: "P7",
        x: 525,
        y: 535,
        name: "",
        occupiedSpaces: 1276,
        totalSpaces: 1277,
        hourlyRate: 5.00,
        visitorHours: "7:00am to 10:30pm",
        permitHours: null,
        maxCharge: "$12"
    },

    {
        id: "P18",
        x: 450,
        y: 630,
        name: "",
        occupiedSpaces: 373,
        totalSpaces: 623,
        hourlyRate: 5.00,
        visitorHours: "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",
        permitHours: "7:00am to 5:00pm Mon-Fri",
        maxCharge: null
    }

];


export function getParkingLot(lotId) {
    return parkingLots.find(
        lot => lot.id === lotId
    );
}