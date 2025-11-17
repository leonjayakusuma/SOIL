import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server returns an error if an invalid type is sent. For example itemId can't be a string but here it is
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if the response is not 200
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const validItemId = "fdsa"; // Change the type to string to cause error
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

test("Should not add item to cart with invalid type", async () => {
    const response = await getResponse();
    expect(response.status).not.toBe(200);
});
