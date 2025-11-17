import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server rejects any invalid types. For example itemId can't be a string but here it is
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if it's not 200
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const itemId = "fsda"; // Change the type to string to cause error
    const rating = 3;
    const reviewTxt = "This is a test review";
    const reviewResponse = await fetch(`${getServerURL()}/api/createReview`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            itemId,
            rating,
            reviewTxt,
        }),
    });
    return reviewResponse;
}

test("Review should not be created with invalid type", async () => {
    const response = await getResponse();
    expect(response.status).not.toBe(200);
});
