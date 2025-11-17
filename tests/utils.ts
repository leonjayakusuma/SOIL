import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

// Send fetch requset to `/login` to get the access token with password = a and email = a@a.com
// This uses default login credentials for testing purposes, and gets an access token so that requests can be sent
export async function getAccessToken() {
    const response = await fetch(`${getServerURL()}/api/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email: "a@a.com",
            password: "a",
        }),
    });

    if (response.ok) {
        const data = await response.json();
        return data.data.accessToken;
    } else {
        throw new Error("Failed to get access token");
        // log the error message from response
    }
}

export function getServerURL() {
    if (!process.env.SERVERPORT) {
        throw new Error("SERVERPORT is not set");
    }

    return `http://localhost:${process.env.SERVERPORT}`;
}

getAccessToken();
