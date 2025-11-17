import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server's response is 200 if valid credentials, itemId, rating, reviewTxt are sent
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if it's 200
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const itemId = 1;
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

test("Review should be created", async () => {
    const response = await getResponse();
    expect(response.status).toBe(200);
});
