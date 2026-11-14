const STORAGE_KEY = "hotspotmobile.preferences.v1";


export function loadPreferences() {

    try {

        const storedData = localStorage.getItem(STORAGE_KEY);

        if (!storedData) {
            return {
                ok: true,
                value: null
            };
        }

        return {
            ok: true,
            value: JSON.parse(storedData)
        };

    } catch (error) {

        return {
            ok: false,
            error: error
        };

    }

}


export function savePreferences(preferences) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(preferences)
        );

        return {
            ok: true
        };

    } catch (error) {

        return {
            ok: false,
            error: error
        };

    }

}