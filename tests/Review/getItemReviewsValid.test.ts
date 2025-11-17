import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server returns an array of reviews for a valid itemId with response 200
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if it's 200
 * Then I check if the data is an array
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const validItemId = 1;
    const response = await fetch(`${getServerURL()}/api/itemReviews`, {
        headers: {
            authorization: `Bearer ${accessToken}`,
            "content-type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ itemId: validItemId }),
    });
    return response;
}

test("Item reviews should be gotten", async () => {
    const response = await getResponse();
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data.data)).toBe(true);
});
