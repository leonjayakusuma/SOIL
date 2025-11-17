import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server returns an empty array if an itemId doesn't exist instead of throwing an error
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if the response is 200 an data is an array with length 0
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const invalidItemId = 160;
    const response = await fetch(`${getServerURL()}/api/itemReviews`, {
        headers: {
            authorization: `Bearer ${accessToken}`,
            "content-type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ itemId: invalidItemId }),
    });
    return response;
}

test("Item reviews should not be gotten", async () => {
    const response = await getResponse();
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data.data)).toBe(true);
    expect(data.data.length).toBe(0);
});
