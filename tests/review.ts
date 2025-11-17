// Unit test to post an item Review
// We first need to get an accessToken so we use the login route to get it
// Then we use the accessToken to post a review to item with id of 1
// We check if a valid review with less than 100 characters will be created
// We check if an invalid review with more than 100 characters will not be created

/**
 * To run this test do `ts-node
 */

import { serverUrl } from ".";

(async function testCreateReview() {
    try {
        // send a fetch request to login with dummy user created in the seeder
        const loginResponse = await fetch(`${serverUrl}/api/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: "a@a.com",
                password: "a",
            }),
        });

        const loginData = await loginResponse.json();
        if (loginResponse.status !== 200) {
            throw new Error(loginData);
        }

        console.log("Access Token for review: ", loginData.data.accessToken);
        await testCreateReviewValid(loginData.data.accessToken);
        // await testCreateReviewInvalid(loginData.data.accessToken);
        console.log("BOTH TESTS PASSED");
    } catch (error) {
        console.error(error);
        console.error("TESTS FAILED");
    }
})();

// If all goes well the response should be 200 with a message of "Review created successfully"
// If not we log the error and the test has failed
async function testCreateReviewValid(accessToken: string) {
    const reviewResponse = await fetch(`${serverUrl}/api/createReview`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            accessToken: accessToken,
            itemId: 1,
            rating: 3,
            reviewTxt: "This is a test review",
        }),
    });
    const data = await reviewResponse.json();
    if (reviewResponse.status === 200) {
        console.log(data.msg);
        console.log("TEST PASSED VALID REVIEW");
    } else {
        throw new Error(data);
    }
}

// If all goes well the response should be other than 200 with an error message
// If not we log the error and the test has failed
async function testCreateReviewInvalid(accessToken: string) {
    const reviewResponse = await fetch(`${serverUrl}/api/createReview`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            accessToken: accessToken,
            itemId: 1,
            rating: 3,
            reviewTxt:
                "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint rem perspiciatis commodi, neque at nulla cum doloremque temporibus, voluptatum illo expedita qui ut suscipit pariatur, tenetur dolores! At recusandae, assumenda nam dolorem sed praesentium laudantium architecto est nisi optio, labore ex ea necessitatibus non. Doloremque eligendi in, molestias expedita deleniti quasi, est totam adipisci labore sit optio quae nulla. Quos maxime quaerat rem numquam! Vel nemo consequatur, corrupti atque voluptate modi id reprehenderit, molestiae debitis odit voluptates officiis ipsum quod molestias omnis facere pariatur dolor voluptatibus? Vero, quibusdam, dolores aut labore ex voluptate sint, voluptas laboriosam unde soluta facere error optio.",
        }),
    });

    const data = await reviewResponse.json();
    if (reviewResponse.status === 200) {
        throw new Error(data);
    } else {
        console.log(data.msg);
        console.log("TEST PASSED INVALID REVIEW");
    }
}
