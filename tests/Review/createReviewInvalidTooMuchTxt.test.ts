import { getAccessToken, getServerURL } from "../utils";

/**
 * I use a basic fetch request to send data to the server
 * The server rejects any text exceeding 100 words or 1000 characters
 * I initially get an access token and then use that to send a request to the server
 * So here I get the response back and check if it's not 200
 * Refer to the README for more info on tests
 */
async function getResponse(): Promise<Response> {
    const accessToken = await getAccessToken();
    const itemId = 1;
    const rating = 3;
    const reviewTxt =
        "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint rem perspiciatis commodi, neque at nulla cum doloremque temporibus, voluptatum illo expedita qui ut suscipit pariatur, tenetur dolores! At recusandae, assumenda nam dolorem sed praesentium laudantium architecto est nisi optio, labore ex ea necessitatibus non. Doloremque eligendi in, molestias expedita deleniti quasi, est totam adipisci labore sit optio quae nulla. Quos maxime quaerat rem numquam! Vel nemo consequatur, corrupti atque voluptate modi id reprehenderit, molestiae debitis odit voluptates officiis ipsum quod molestias omnis facere pariatur dolor voluptatibus? Vero, quibusdam, dolores aut labore ex voluptate sint, voluptas laboriosam unde soluta facere error optio.";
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

test("Review should not be created", async () => {
    const response = await getResponse();
    expect(response.status).not.toBe(200);
});
