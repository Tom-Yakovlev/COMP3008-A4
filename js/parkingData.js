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

        occupiedSpaces: 59,
        totalSpaces: 138,

        hourlyRate: 5.00,

        // Hey boys! Renamed maxCharge and made it a float versus a string for display purposes.
        // This is to allow for the calculation of the maximum charge for a single parking session.
        // did the same for the rest of the lots...
        // see line 278 of app.js for appropriate check using 
        maxSessionCharge: 20.00,

        visitorHours:
            "7:00am to 10:30pm Mon-Fri (4 hour maximum) and 7:00am to 10:30pm Weekend (No Maximum)",

        visitorWindows: {
            weekdays: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: 240
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: null
    },


    {
        id: "P2",
        x: 475,
        y: 1380,

        occupiedSpaces: 53,
        totalSpaces: 77,

        hourlyRate: 5.00,
        maxSessionCharge: 20.00,

        visitorHours:
            "7:00am to 10:30pm Mon-Fri (4 hour maximum) and 7:00am to 10:30pm Weekend (No Maximum)",

        visitorWindows: {
            weekdays: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: 240
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: null
    },


    {
        id: "P3",
        x: 855,
        y: 1220,

        occupiedSpaces: 9,
        totalSpaces: 116,

        hourlyRate: 5.00,
        maxSessionCharge: null,

        visitorHours:
            "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",

        visitorWindows: {
            weekdays: {
                opens: "17:00",
                closes: "22:30",
                maxDurationMinutes: null
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: "7:00am to 5:00pm Mon-Fri"
    },


    {
        id: "P4",
        x: 605,
        y: 1115,

        occupiedSpaces: 7,
        totalSpaces: 91,

        hourlyRate: 5.00,
        maxSessionCharge: null,

        visitorHours:
            "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",

        visitorWindows: {
            weekdays: {
                opens: "17:00",
                closes: "22:30",
                maxDurationMinutes: null
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: "7:00am to 5:00pm Mon-Fri"
    },


    {
        id: "P5",
        x: 770,
        y: 900,

        name: "HotSpot Lot 1005",

        occupiedSpaces: 211,
        totalSpaces: 604,

        hourlyRate: 5.00,
        maxSessionCharge: 15.00,

        visitorHours:
            "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",

        visitorWindows: {
            weekdays: {
                opens: "17:00",
                closes: "22:30",
                maxDurationMinutes: null
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: "Permit parking otherwise."
    },


    {
        id: "P6",
        x: 300,
        y: 600,

        occupiedSpaces: 301,
        totalSpaces: 518,

        hourlyRate: 5.00,
        maxSessionCharge: null,

        visitorHours:
            "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",

        visitorWindows: {
            weekdays: {
                opens: "17:00",
                closes: "22:30",
                maxDurationMinutes: null
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: "7:00am to 5:00pm Mon-Fri"
    },


    {
        id: "P7",
        x: 525,
        y: 535,

        occupiedSpaces: 1276,
        totalSpaces: 1277,

        hourlyRate: 5.00,
        maxSessionCharge: 12.00,

        visitorHours: "7:00am to 10:30pm",

        visitorWindows: {
            weekdays: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: null
    },


    {
        id: "P18",
        x: 450,
        y: 630,

        occupiedSpaces: 373,
        totalSpaces: 623,

        hourlyRate: 5.00,
        maxSessionCharge: null,

        visitorHours:
            "5:00pm to 10:30pm Mon-Fri and 7:00am to 10:30pm Weekend",

        visitorWindows: {
            weekdays: {
                opens: "17:00",
                closes: "22:30",
                maxDurationMinutes: null
            },
            weekends: {
                opens: "07:00",
                closes: "22:30",
                maxDurationMinutes: null
            }
        },

        permitHours: "7:00am to 5:00pm Mon-Fri"
    }

];


export function getParkingLot(lotId) {
    return parkingLots.find(
        lot => lot.id === lotId
    );
}