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


const WALLET_STORAGE_KEY =
    "hotspotmobile.walletBalance.v1";

export function loadWalletBalance(
    defaultBalance = 24.16
) {
    try {
        const storedValue =
            localStorage.getItem(WALLET_STORAGE_KEY);

        if (storedValue === null) {
            return {
                ok: true,
                value: defaultBalance
            };
        }

        const balance = Number(storedValue);

        if (
            !Number.isFinite(balance) ||
            balance < 0
        ) {
            return {
                ok: false,
                error: new Error("Invalid stored wallet balance.")
            };
        }

        return {
            ok: true,
            value: balance
        };

    } catch (error) {
        return {
            ok: false,
            error
        };
    }
}

export function saveWalletBalance(balance) {
    try {
        if (
            !Number.isFinite(balance) ||
            balance < 0
        ) {
            throw new Error("Invalid wallet balance.");
        }

        localStorage.setItem(
            WALLET_STORAGE_KEY,
            balance.toFixed(2)
        );

        return {
            ok: true
        };

    } catch (error) {
        return {
            ok: false,
            error
        };
    }
}