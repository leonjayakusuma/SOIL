import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server returns an error if an invalid itemId is sent
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if the response is not 200
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const invalidItemId = 160;
    const response = await fetch(`${getServerURL()}/api/addItemToCart`, {
        headers: {
            authorization: `Bearer ${accessToken}`,
            "content-type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ itemId: invalidItemId }),
    });
    return response;
}

test("Should not add item to cart", async () => {
    const response = await getResponse();
    expect(response.status).not.toBe(200);
});
