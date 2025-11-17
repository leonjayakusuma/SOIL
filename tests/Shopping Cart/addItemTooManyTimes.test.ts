import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server returns an error if an item is added more than 255 times
 * I initially get an access token and then use that to send a request to the server
 * I send the same request 255 times and then send it one more time
 * And check if the response is not 200
 * This test takes a bit of time so I increased the timeout
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const validItemId = 2;
    const response = await fetch(`${getServerURL()}/api/addItemToCart`, {
        headers: {
            authorization: `Bearer ${accessToken}`,
            "content-type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ itemId: validItemId }),
    });
    return response;
}

test("Quantity should not be more than 255", async () => {
    // Add it 255 times
    for (let i = 0; i < 255; i++) {
        await getResponse();
    }
    // Add it one more time
    const response = await getResponse();
    expect(response.status).not.toBe(200);
}, 1000000);
