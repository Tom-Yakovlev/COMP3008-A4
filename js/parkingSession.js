// This module handles time and cost calculations
// ...Keeps the pricing rules separate from the interface logic; separation of responsibilities, Lecture 14

const TIME_ZONE = "America/Toronto";

export function getOttawaNow() {
// Returns the current date and time in Ottawa, including the weekday, hour, minute, second, and whether it's a weekend.

    const parts = new Intl.DateTimeFormat("en-CA", {

        timeZone: TIME_ZONE,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"

    }).formatToParts(new Date());

    const values = {};
    parts.forEach(part => {
        values[part.type] = part.value;
    });

    const hour = Number(values.hour);
    const minute = Number(values.minute);
    const second = Number(values.second);

    return {
        weekday: values.weekday,
        hour,
        minute,
        second,
        minuteOfDay: hour * 60 + minute,

        isWeekend:
            values.weekday === "Sat" ||
            values.weekday === "Sun",

        display: new Intl.DateTimeFormat("en-CA", {

            timeZone: TIME_ZONE,
            hour: "numeric",
            minute: "2-digit",
            hour12: true

        }).format(new Date())
    };

}

export function timeToMinutes(timeValue) {
    if (!timeValue) {
        return null;
    }

    const [hours, minutes] =
        timeValue.split(":").map(Number);

    if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
    ) {
        return null;
    }

    return hours * 60 + minutes;
}


export function minutesToTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(minutes).padStart(2, "0")
    );
}

export function formatTime(timeValue) {
    if (!timeValue) {
        return "";
    }
    const [hours, minutes] =
        timeValue.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function formatCurrency(cents) {
    if (!Number.isFinite(cents)) {
        return "Unavailable";
    }
    return new Intl.NumberFormat("en-CA", {
        style: "currency",
        currency: "CAD"
    }).format(cents / 100);
}


export function formatDuration(minutes) {
    if (!Number.isFinite(minutes) || minutes <= 0) {
        return "0 Minutes";
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    const parts = [];

    if (hours > 0) {
        parts.push(
            `${hours} ${hours === 1 ? "Hour" : "Hours"}`
        );
    }

    if (remainingMinutes > 0) {
        parts.push(
            `${remainingMinutes} ${
                remainingMinutes === 1 ? "Minute" : "Minutes"
            }`
        );
    }

    return parts.join(" ");
}

export function getVisitorAvailability(
    lot,
    now = getOttawaNow()
) {

    if (!lot || !lot.visitorWindows) {
        return {
            isOpen: false,
            window: null,
            message: "Parking hours are unavailable."
        };
    }

    const window = now.isWeekend
        ? lot.visitorWindows.weekends
        : lot.visitorWindows.weekdays;

    if (!window) {
        return {
            isOpen: false,
            window: null,
            message: "Visitor parking is unavailable today."
        };
    }

    const openingMinute =
        timeToMinutes(window.opens);
    const closingMinute =
        timeToMinutes(window.closes);

    if (
        openingMinute === null ||
        closingMinute === null
    ) {
        return {
            isOpen: false,
            window: null,
            message: "Parking hours could not be determined."
        };
    }

    const isOpen =
        now.minuteOfDay >= openingMinute &&
        now.minuteOfDay < closingMinute;

    let message = "";
    if (now.minuteOfDay < openingMinute) {
        message =
            `Visitor parking opens at ${formatTime(window.opens)}.`;

    } else if (now.minuteOfDay >= closingMinute) {
        message =
            `Visitor parking has closed for today at ${formatTime(window.closes)}.`;
    }

    return {
        isOpen,
        window,
        openingMinute,
        closingMinute,
        message
    };
}


export function getEndTimeLimits(
    lot,
    now = getOttawaNow()
) {

    const availability =
        getVisitorAvailability(lot, now);

    if (!availability.isOpen) {
        return {
            isOpen: false,
            min: "",
            max: "",
            message: availability.message
        };
    }

    const earliestEnd =
        now.minuteOfDay + 1;

    let latestEnd =
        availability.closingMinute;

    if (
        Number.isFinite(
            availability.window.maxDurationMinutes
        )
    ) {
        latestEnd = Math.min(
            latestEnd,
            now.minuteOfDay +
            availability.window.maxDurationMinutes
        );
    }

    if (earliestEnd > latestEnd) {
        return {
            isOpen: false,
            min: "",
            max: "",
            message: "There is not enough visitor parking time remaining today."
        };
    }

    return {
        isOpen: true,
        min: minutesToTime(earliestEnd),
        max: minutesToTime(latestEnd),
        message: ""
    };
}


export function getDefaultEndTime(
    lot,
    now = getOttawaNow()
) {

    const limits = getEndTimeLimits(lot, now);

    if (!limits.isOpen) {
        return "";
    }

    const earliest = timeToMinutes(limits.min);
    const latest = timeToMinutes(limits.max);

    const defaultTime = Math.min(
        // Default to approximately one hour from now.
        now.minuteOfDay + 60,
        latest
    );

    if (defaultTime < earliest) {
        return "";
    }

    return minutesToTime(defaultTime);
}


export function calculateParkingQuote(
    lot,
    endTime,
    now = getOttawaNow()
) {

    const errors = {
        time: "",
        rate: ""
    };

    const availability =
        getVisitorAvailability(lot, now);
    const endMinute =
        timeToMinutes(endTime);

    let durationMinutes = 0;

    if (!availability.isOpen) {
        errors.time = availability.message;
    }

    if (endMinute === null) {
        errors.time =
            errors.time || "Please select a parking end time.";

    } else {
        durationMinutes =
            endMinute - now.minuteOfDay;

        if (durationMinutes <= 0) {
            errors.time =
                "Your parking end time must be later than the current time.";

        } else if (
            availability.closingMinute !== undefined &&
            endMinute > availability.closingMinute
        ) {
            errors.time =
                `Parking must end by ${formatTime(availability.window.closes)}.`;

        } else if (
            Number.isFinite(
                availability.window?.maxDurationMinutes
            ) &&
            durationMinutes >
            availability.window.maxDurationMinutes
        ) {
            errors.time =
                `This lot has a maximum parking duration of ${
                    availability.window.maxDurationMinutes / 60
                } hours today.`;
        }
    }

    if (
        !Number.isFinite(lot?.hourlyRate) ||
        lot.hourlyRate <= 0
    ) {
        errors.rate =
            "An hourly rate is not available for this parking lot.";
    }

    let rawCostCents = null;
    let costCents = null;
    let wasCapped = false;

    if (
        Number.isFinite(lot?.hourlyRate) &&
        lot.hourlyRate > 0 &&
        durationMinutes > 0
    ) {
        rawCostCents = Math.round(
            lot.hourlyRate * 100 *
            durationMinutes / 60
        );

        costCents = rawCostCents;

        if (
            Number.isFinite(lot.maxSessionCharge) &&
            lot.maxSessionCharge >= 0
        ) {
            const maximumCents = Math.round(
                lot.maxSessionCharge * 100
            );

            if (costCents > maximumCents) {
                costCents = maximumCents;
                wasCapped = true;
            }
        }
    }

    return {
        valid:
            !errors.time &&
            !errors.rate &&
            costCents !== null,
        errors,
        durationMinutes,
        rawCostCents,
        costCents,
        wasCapped
    };
}