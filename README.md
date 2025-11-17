https://github.com/rmit-fsd-2024-s1/s4072726-s3976304-a2

How to run this project: -
navigate to the root directory of the project and run the following command:

```
npm install
npm run dev
```

How does it work? I use vite proxies to match requests to the server port

Node version used - v20.11.1

# Implementation Info

## General

-   A user can click on a specific user they see in the reviews to navigate to their user page. Here they can see all the reviews the other user has published, and can follow or unfollow the user
-   A higher order functions are used in the client-side to do fetch request with error handling itself
-   A higher order function is used on the server-side to return a proper response with error handilng
-   `dompurify` is used to purify all requests sent
-   Validation is done in the middle-end to see if the json properties are the proper types
-   Sequelize-ts has been used for the models
-   For maximum character errors sequelize-ts and the higher order functions are setup to respond with an error message
-   Because of this the numbers will not overflow and the string's wouldn't be too long
-   In other words, specific sizes are set for columns in the table and also the maximum number of rows users can have for some aspects to hinder botting attacks

## Tests

-   The main test folder can be found in the `/tests` folder and can be run using `npm run test`
-   Ensure that the backend server is running before running this and it can be run using `npm run server-dev`
-   REST API calls with invalid and valid data would be sent to the server and the response's status and data type is compared to see if it matches the expected results
-   It was confirmed by Matt that entirely unit testing the backend through sending invalid and valid data would be fine even though it's not recommended

## Part A: Database Schema Model Files

The ER diagram is in the server folder
![ER Diagram](server/ER%20Diagram.png)

The visual representation of the schema can be found [here](server/schema.png)

-   ER diagram might have slight naming differences from the model
-   Routes which require authorization are protected using jwt checking to see if a valid bearer access token is provided

## Part B: Sign Up and Sign In

-   A user can logout or delete their account by navigating to the profile page and clicking logout
-   Bcrypt is used to hash passwords
-   JWTs are used to handle refresh and access tokens
-   Refresh tokens are used to get a new access token once the access token expires
-   Refresh tokens last significantly longer than an access token
-   Refresh tokens are stored in the database while the userId and expiration date and time are encoded into the access token using JWT
-   A maximum of 100 refresh tokens can be created in the database for a specific user, if more is created, the latest refresh token is retrieved and returned
-   There is a function which runs each hour on the server-side to remove expired refresh tokens from the database
-   If the access token and refresh token both have expired, a login is prompted
-   A name can't be more than 15 characters, and an email can't be more than 254 characters and password can't be more than 100 characters.
-   Client and server side checks are done to check the character count. In the server-side because of how sequelize-ts and the higher order functions are set up, it will error out and return an invalid response if the character counts don't conform to the requirements
-   The maximum number of users possible is 4_294_967_295 and it will respond back with an error message if more than that is created

## Part C: Profile Management

There are five parts to profile management:

-   Fetch profile data
    -   Implemented with `useEffect` with empty [] dependency array (so it is only called once), inside the `useEffect`, call an API endpoint from a higher order function `getProfileInfo` defined in @api/User.ts to fetch the user's data and set the state with the user's data. Error handling with throw error and catch in case the fetch inside `getProfileInfo` fail
    -   Backend implementation: The API endpoint `/api/profileInfo` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the user's data is fetched from the database and sent back as a response. If the user is not authenticated, a 401 status code is sent back.
-   Edit profile data:
    -   A user can edit their profile data, including their name and email.
    -   Implemented with an event handler that gets called when the user clicks the save button. The event handler calls an API endpoint from a higher order function `updateBasicUserInfo` defined in @api/User.ts to edit the user's data. `isEditing` state is set to false to close the edit form with `setIsEditing`.
    -   Backend implementation: The API endpoint `/api/updateBasicUserInfo` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the user's data is fetched from the database and updated with the new data sent in the request. If the user is not authenticated, a 401 status code is sent back.
-   Logout user:
    -   Implemented with an event handler that gets called when the user clicks the logout button. The event handler calls an API endpoint from a higher order function `logoutUser` defined in @api/User.ts to logout the user. If logout is successful, three things will happen. First, `cartItems` state is set to be an empty array to clear the cart. Second, there will be a popup telling the user that the Finally, the user is redirected to the home page with `navigate('/')`, where navigate is an instance of the `useNavigate` hook from `react-router`.
    -   Backend implementation: The API endpoint `/api/logout` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the user's refresh token is removed from the database. If the user is not authenticated, a 401 status code is sent back.
-   Delete user:
    -   Implemented with an event handler that gets called when the user clicks the delete button. The event handler calls an API endpoint from a higher order function `deleteLoggedInUser` defined in @api/User.ts to delete the user. If delete is successful, the same side effect will happen as when the user logouts, with the addition that the form will close with `handleClose`, where it calls `setIsOpen(false)`.
    -   Backend implementation: The API endpoint `/api/deleteUser` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the user's data is deleted from the database. If the user is not authenticated, a 401 status code is sent back.
-   Change password
    -   Implemented in two steps: First, checks that the old password input match with the one in the database. If the next button is clicked, calls an API endpoint from a higher order function `checkOldPswd` defined in @api/User.ts to check whether the old password that the user input match with the old password of the user in the database. If the old password is correct, the `isOldPswdCorrect` state is set to true. Second, if the old password is correct, the user can input the new password and confirm the new password now that the paginate function is called so it goes to the next step. If the confirm button is clicked, calls an API endpoint from a higher order function `changePassword` defined in @api/User.ts to change the user's password. If the password is changed successfully, the form will close and redirect to `/login` and there will be a popup that indicates that the user successfully change their password
    -   Backend implementation: The API endpoint `/api/checkOldPswd` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the old password that the user input is checked with the old password of the user in the database. If the old password is correct, a 200 status code is sent back. If the old password is not correct, a 401 status code is sent back. The API endpoint `/api/changePassword` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the user's password is updated with the new password sent in the request. If the user is not authenticated, a 401 status code is sent back.

## Part D: Standard and Special Products

-   At this point, a decision was made to change the database item model to have an `isSpecial` column too.
-   At server start, if no special items exist, it will randomly choose 8 items and make them specials

## Part E: Shopping Cart

    The frontend part of Add item to cart is implemented with a button on the ItemCard component, meanwhile all the other CRUD functionalities of Shopping Cart is implemented using MUI DataGrid. The maximum quantity for an item is 255 and it's validated in the client and server side

-   Implementation details:

    -   Add item to cart:
        -   Implemented with an event handler that gets called when the user clicks the add to cart button with the icon `+`. The event handler calls an API endpoint from a higher order function `addItemToCart` defined in @api/User.ts to add the item to the cart. If the item is added successfully, a popup will appear that indicates that the item is added to the cart. The items counter on the left side of the cart icon in navigation bar will also increase by 1 if it is a new item.
        -   Backend implementation: The API endpoint `/api/cart` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the item is added to the user's cart in the database. If the user is not authenticated, a 401 status code is sent back.
    -   Fetch cart items:
        -   Implemented with `useEffect` with empty [] dependency array (so it is only called once), inside the `useEffect`, call an API endpoint from a higher order function `getUserCart` defined in @api/User.ts to fetch the user's cart items and set the state with the user's cart items. Error handling with throw error and catch in case the fetch inside `getUserCart` fail
        -   Backend implementation: The API endpoint `/api/cartItems` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the user's cart items are fetched from the database and sent back as a response. If the user is not authenticated, a 401 status code is sent back.
    -   Remove item from cart:
        -   Implemented with an event handler that gets called when the user clicks the delete button with the trash bin icon. The event handler calls an API endpoint from a higher order function `deleteItemFromCart` defined in @api/User.ts to remove the item from the cart. If the item is removed successfully, it will set state of the cart to the newly updated cart with the item removed.
        -   Backend implementation: The API endpoint `/api/deleteItemFromCart` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the item is removed from the user's cart in the database. If the user is not authenticated, a 401 status code is sent back.
    -   Update item quantity in cart:
        -   Implemented with an event handler that gets called when the user clicks the update button. The event handler calls an API endpoint from a higher order function `updateItemQuantityFromCart` defined in @api/User.ts to update the item quantity in the cart. If the item quantity is updated successfully, a popup will appear that indicates that the item quantity is updated.
        -   Backend implementation: The API endpoint `/api/updateItemQuantityFromCart` is protected with a middleware that checks if the user is authenticated. If the user is authenticated, the item quantity is updated in the user's cart in the database. If the user is not authenticated, a 401 status code is sent back.

## Part F: Shopping Cart Unit Tests (Jest)

-   Refer `Tests` mentioned above

## Part G: Reviews

-   A user can click on an item's title on the `/shop` page and navigate to that specific item's page to see the item's information, reviews and to post/edit reviews
-   If a review is too long (especially in mobiles) it would be compressed and a `see more` button would be added (should refresh the page if the browser's dev tools are used to decrease the width, to see the see more button. This is done for efficiency reasons)
-   For the tests refer `Tests` mentioned above

# HD Part: Admin Dashboard

    In the table, for you to access a property to change, you will have to double click on the specific cell

    Due to the nature of MUI x data grid some info might not be seen unless the horizontal scroll button is used.

    Due to the nature of the tables used, when resizing using developer tools for checking media query a reload is required for it to fit to the screen. This is because in MUIx datagrid they don't constantly update it for efficiency reasons probably.

    To run access the dashboard navigate to `admin/client` and run `npm i` and `npm run dev`

    The SOIL server side was modified to add graphql support as was suggested by Matt

    The dashboard clientside is in a different folder and uses a different port when launching

    All of the admin dashboard is implemented with graphql and apollo client and is implemented as a separate website that is not connected to SOIL frontend. All the tables are implemented with MUI Datagrid. The MUI Datagrid comes with a bunch of functionalities such as sorting based on each field, changing the width of each column dynamically, as well as pagination. All the graphs are implemented with react-chart-js-2 and chart.js. For subscriptions part, the client needs to have a websocket connection with the server to receive real-time updates. The websocket connection is implemented using graphql-ws library to create a split link between usual operations and websocket operations in case of subscriptions.

    The documentation for the graphql endpoints can be accessed by going to http://localhost:{SERVERPORT}/graphql

    SERVERPORT should be 4000 by default as defined in .env file. If the server is running on a different port, replace 4000 with the port number

## Part H: Users Table and Items Table

    comes in two parts: 1) block and unblock a user and 2) add / edit / delete standard and special products

### 1. Block and unblock a user:

    - Blocking a user prevents the user from editing or creating a new review

    -   Frontend implementation: Implemented with MUI Datagrid. The user can block and unblock a user by clicking the block or unblock button in the user table. The user can also see the user's email, name, and whether the user is blocked or not. Connects to the backend with Apollo Client's useMutation hook to call the blockUser and unblockUser mutations and the useQuery hook to fetch all the user data. If the user is blocked or unblocked successfully, the user table will be updated with the new user data.
    - Backend implementation:
        - getAllUsers: defined as a query. simply uses sequelize's findAll method from the User model to get all the users
        - blockUser: Defined as a mutation. uses sequelize's update method from the User model to update the user's blocked status to the opposite of the current block status of the user. If the user is currently blocked, it will unblock the user. If the user is currently unblocked, it will block the user.

### 2. Add / edit / delete standard and special products:

    -   Frontend implementation: Implemented with MUI Datagrid. The admin can also see the item's name, price, quantity, and whether the item is special or not. Connects to the backend with Apollo Client's useMutation hook to call the addItem, editItem, and deleteItem mutations and the useQuery hook to fetch all the item data. If the item is added, edited, or deleted successfully, the item table will be updated with the new item data.
    - Backend implementation:
        - getAllItems: defined as a query. simply uses sequelize's findAll method from the Item model to get all the items. Have to use the include option to include the Tag model to get the item's tag
        - createItem: Defined as a mutation. uses sequelize's create method from the Item model to add a new item to the database and return the newly created item's id to the frontend
        - editItem: Defined as a mutation. uses sequelize's update method from the Item model to update the item's name, price, quantity, and isSpecial status. Validate such that when item does not exist, then it will return an error message
        - deleteItem: Defined as a mutation. uses sequelize's destroy method from the Item model to delete the item with the given primary key of id from the database. If item is not found, then it will throw an  error.

## Part I: Flagged Reviews Table

    The auto flagging of reviews as inappropriate has been implemented using two libraries: `bad-words` and `sentiment`. The `bad-words` library is used to check if the review contains any profanity. The `sentiment` library performs sentiment analysis using NLP and checks whenever createReview and editReview is called. If the review contains any bad words or profanity or have negative sentiment, the review will be flagged as inappropriate. The admin can see all the flagged reviews and delete the flagged reviews if necessary.

    -   Frontend implementation: Implemented with MUI Datagrid. The admin can see the review's content, rating, and whether the review is flagged or not. Connects to the backend with Apollo Client's useMutation hook to call the deleteReview mutations and the useQuery hook to fetch all the review data. If the review is deleted successfully, the review table will be updated with the new review data.
    - Backend implementation:
        - getFlaggedReviews: defined as a query. simply uses sequelize's findAll method from the Review model to get all the reviews. Have to use the include option to include the User model to get the review's username as well as whether the user is blocked and the Item model to get the review's item title
        - deleteReview: Defined as a mutation. uses sequelize's update method from the Review model to update the review's deleted status to be true. It does not destroy the review for monitoring purposes. If the review is deleted successfully, it will return the review's id to the frontend

## Part J: Most Recent Reviews and Metrics

    When a user edits a review too it's shown. This is because editing can also be considered as "submitting a review", and the spec specifically requested for "submitting a review".

    The recent reviews include the deleted reviews by admins too. This was a design choice.

    This part comes in two parts: 1) most recent reviews and 2) two distinct metrics that shows user engagement with the products in a visual manner.

    The most recent reviews and metrics are displayed in the admin dashboard. The most recent reviews are displayed in a table, and the metrics are displayed in a bar graph. The metrics . Both the most recent reviews and the metrics are updated in real-time whenever a review is added or edited.

### 1. Most Recent Reviews Table:

-   Frontend implementation:

        Implemented with MUI Datagrid. The admin can see the most recent reviews. Connects to the backend with Apollo Client's useSubscription hook to fetch all the most recent reviews. This table updates in real-time as it utilizes Apollo Client's useSubscription hook with websockets. The most recent reviews are displayed in a table with the review's content, rating, and the user who posted the review, as well as the item that is reviewed. If the fetch is loading or error, it will be displayed as a message and the table will not render, it will only render if the data is not empty from graphql subscription.

-   Backend implementation:

          - getMostRecentReviews: defined as a subscription. It subscribes to the REVIEWS_UPDATED event. Everytime there is a new even emitted, it will return the most recent reviews to the frontend. Everytime the user creates, edits, or deletes a review, an event will be published to the REVIEWS_UPDATED event.

### 2. Metrics Graphs:

Implemented as two graphs, the first graph shows the number of reviews as a time series starting from four days ago to yesterday. The second graph shows the average rating across all of SOIL website as a time series starting from four days ago to yesterday.

#### Metric 1 - Number of Reviews:

-   This is helpful to see the total engagement on the website. By showcasing multiple days, patterns can be identified which could be linked to events occuring on certain days, which could help boost engagement.

-   Frontend implementation:

          Implemented with react-chart-js-2 and chart.js. The admin can see a graph that shows how many reviews the website receives from four days ago until yesterday. Connects to the backend with Apollo Client's useQuery hook to fetch all the number of reviews. The metrics are displayed in a line graph. As like the other implementation that uses useQuery, it will not render unless there is data returned from the graphql useQuery. For the review count today, it uses useSubscription to make sure it is real time updated. It also will not render unless there is a review count today data returned from the useSubscription.

-   Backend implementation:

          - getReviewCountsPrevDays: defined as a query. It uses sequelize's count method from the Review model to get the number of reviews from four days ago until yesterday. It uses the dateCreated field in the Review model to filter the reviews based on the dateCreated date. It returns an object containing two arrays to the frontend, the first array is the arrays of dates, the second array is the array of number of reviews.
          - getReviewCountToday: defined as a subscription. It subscribes to REVIEWS_UPDATED event. As mentioned before, everytime any user creates, edit, or deletes a review, they will publish to the REVIEWS_UPDATED event and call the setBasicReviewInfo(). In setBasicReviewInfo, the values of reviewCountToday is updated. The update process is as follows: it filters all the reviews for today using Op.between from sequelize. The arguments of Op.between are startOfToday date string and endOfToday date string. And then, reviewCountToday is set to reviews.length

#### Metric 2 - Mean (Average) of Review Ratings

-   This metric helps the dashboard user to see how good their products are. By analysing the past few days it can be seen if certain additions, edits would have made the consumers like it. It can also be used to analyse whether certain events which occurred on that day would have pleased or displeased the user.

-   Frontend Implementation:

          Refer to the frontend implementation of Metric 1.

-   Backend Implementatioin:

          Refer to the backend implementation of Metric 1. Except with some differences. It actually uses a lot of the same functions that Metric 1's backend implementation uses. It uses setBasicReviewInfo that is called by all the CRUD for reviews. The part that is relevant here is that from the part where reviews are fetched, we further process the ratings and sum it in accumulator reducer. We also need to handle zero division error when the length of the reviews is zero.

# Asset crediting

All credits to the assets are provided here.
All credits goes the relevant authors of these webpages.
All credits to the assets are provided in a link in the footer, which redirects to `/credits` which shows all the credits. Since this was just for credits and legal reasons, this webpage wasn't styled much.

Assets:
homepagefruits.png by gankogroup - https://www.vecteezy.com/photo/35819558-ai-generated-shopping-bag-in-the-open-with-fruits-and-vegetables
remove.bg (https://www.remove.bg/) website was used to remove the background
waifu2x.net was used for upscaling (https://www.waifu2x.net/)

gardening.jpg by John Boga - https://unsplash.com/photos/greyscale-photo-of-gardening-tools-hYbWJvCHVRo

bg vid
Kindel Media - https://www.pexels.com/video/a-close-up-video-of-vegetables-on-the-farm-7456696/
Roman Odintsov - https://www.pexels.com/video/tomatoes-plantation-6520474/
Zen Chung - https://www.pexels.com/video/women-checking-the-newly-harvested-eggplants-5527769/

water drop
drejzina248867 - https://www.vecteezy.com/vector-art/2297984-water-drop-international-water-power-plant-life-giving-moisture-cartoon-style

sun
goff.brian - https://www.vecteezy.com/vector-art/551126-sun-icon

soil1
studiogstock - https://www.vecteezy.com/vector-art/3807679-ground-in-sack

soil
usmanabce - https://www.vecteezy.com/vector-art/16870754-compost-vector-icon-design

pest
max.icons - https://www.flaticon.com/free-icon/pests_1886956

season
freepik - https://www.flaticon.com/free-icon/season_2964502?term=season&page=1&position=2&origin=search&related_id=2964502

prune
smashicons - https://www.flaticon.com/free-icon/pruning-shears_2296453?term=prune&page=1&position=2&origin=search&related_id=2296453

itempics based in ids
1 - https://unsplash.com/photos/shallow-focus-photography-of-brown-eggs-Hj53USePB1E

2 - https://unsplash.com/photos/raw-chicken-meat-on-brown-wooden-chopping-board-9zLa37VNL38

3 - https://unsplash.com/photos/a-person-holding-a-piece-of-bread-with-cottage-cheese-on-it-HVa4BCkBl-A

4 - https://unsplash.com/photos/grilled-fish-cooked-vegetables-and-fork-on-plate-bpPTlXWTOvg

5 - https://unsplash.com/photos/a-school-of-fishes-eJlYVMkyPXI

6 - https://unsplash.com/photos/closeup-photo-of-red-pepper-and-herbs-M3M7D7LZ_n0

7 - https://unsplash.com/photos/assorted-fruits-zeFy-oCUhV8

8 - https://unsplash.com/photos/orange-mushy-dish-in-bow-e75FKtu30fQ

9 - https://unsplash.com/photos/brown-wooden-chopping-board-with-black-beans-and-brown-dried-leaves-uaHShoIDGeo

10 - https://unsplash.com/photos/a-wooden-bowl-filled-with-sugar-on-top-of-a-wooden-table-u_Mwofs_zu0

11 - https://unsplash.com/photos/sliced-bread-on-white-table-KDxZBfEJ6fA

12 - https://unsplash.com/photos/sliced-breads-on-white-surface-WHJTaLqonkU

13 - https://unsplash.com/photos/mason-jar-filled-with-smoothie-S1HuosAnX-Y

14 - https://unsplash.com/photos/two-black-and-white-dairy-cows-looking-on-white-bottles-ru4jyDiLHsI

15 - https://unsplash.com/photos/white-sheep-on-green-grass-field-during-daytime-WpDvF_Ckxzg

16 - https://unsplash.com/photos/selective-focus-photography-of-white-goat-jAMcUbsTvWE

17 - https://unsplash.com/photos/rice-in-bowl-xmuIgjuQG0M

18 - https://unsplash.com/photos/a-glass-bowl-filled-with-rice-on-top-of-a-white-table-wGDGlVxEE20

19 - https://unsplash.com/photos/sliced-lemon-in-white-ceramic-cup-pege1BFGPPc

20 - https://unsplash.com/photos/brown-and-white-ceramic-bowl-GuJ8KO4LywI

21 - https://unsplash.com/photos/green-fruits-on-black-surface-gwxcddjTbw4

22 - https://unsplash.com/photos/sliced-papaya-on-green-banana-leaf-Ooj1c6fhdFM

23 - https://unsplash.com/photos/half-peeled-banana-fruit-0v_1TPz1uXw

24 - https://unsplash.com/photos/watermelon-close-up-photography-aFUHu9WNO3Q

25 - https://unsplash.com/photos/one-red-apple-CoqJGsFVJtM

26 - https://unsplash.com/photos/closeup-photography-of-red-cherry-CR28Ot0ckaE

27 - https://unsplash.com/photos/green-apple-fruit-on-pink-surface-oo3kSFZ7uHk

28 - https://unsplash.com/photos/green-leaf-vegetable-_zV74zUnwmc

29 - https://unsplash.com/photos/cauliflower-vegetable-macro-photography-D8ZrftlvNDE

30 - https://unsplash.com/photos/green-leaf-vegetable-on-white-surface-7iRMOXXxH7c

31 - https://unsplash.com/photos/green-leafy-vegetables-4jpNPu7IW8k

32 - https://unsplash.com/photos/green-and-white-flower-bouquet-4fTaeH37eH0

33 - https://unsplash.com/photos/red-tomatoes-on-brown-wooden-table-eb26eV-ys_k

34 - https://unsplash.com/photos/orange-carrots-on-green-grass-GHRT9j21m2M

35 - https://unsplash.com/photos/green-round-fruits-in-close-up-photography-Sgnhru4-z78

36 - https://unsplash.com/photos/green-and-brown-plant-on-black-textile-pbdj5YkTTRk

37 - https://unsplash.com/photos/a-peanut-butter-and-jelly-sandwich-on-a-cutting-board-zG_Mm1XS25I

38 - https://unsplash.com/photos/sauce-on-bowl-SWyfzICySco

39 - https://unsplash.com/photos/a-jar-of-jam-sitting-on-top-of-a-wooden-cutting-board-H-k2TvVj3g0

40 - https://unsplash.com/photos/brown-coffee-beans-beside-white-ceramic-mug-h9Iq22JJlGk

41 - https://unsplash.com/photos/a-cup-of-tea-with-a-green-leaf-in-it-avqy2o8s2DA

42 - https://unsplash.com/photos/cooked-food-on-tray-sosOqjx31Go

43 - https://unsplash.com/photos/rice-with-meat-and-vegetable-dish-zxPLJJz2o_c

44 - https://unsplash.com/photos/sliced-cheese-on-clear-glass-plate-094mP_CBdpM

45 - https://unsplash.com/photos/yellow-cheese-on-green-and-white-ceramic-plate-nnRdjlAhShI

All recipe pictures were taken from this website - https://www.eatingwell.com/gallery/7827780/400-calorie-high-protein-dinner-recipes/
