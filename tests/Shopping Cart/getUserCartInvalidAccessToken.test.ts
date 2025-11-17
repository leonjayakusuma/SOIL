import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server returns an error if an invalid access token is sent
 * I send a false accessToken to the server
 * I get the response back and check if the response is not 200
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = "invalid_access_token";
    const response = await fetch(`${getServerURL()}/api/cart`, {
        headers: {
            authorization: `Bearer ${accessToken}`,
            "content-type": "application/json",
        },
        method: "POST",
    });
    return response;
}

test("Should not return the user's cart", async () => {
    const response = await getResponse();
    expect(response.status).not.toBe(200);
});
