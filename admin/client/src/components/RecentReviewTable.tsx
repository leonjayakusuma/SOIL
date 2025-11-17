import { gql, useSubscription } from "@apollo/client";
import Typography from "@mui/material/Typography/Typography";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { ReviewTableRow, ReviewGQL } from "@shared/types";
import {
    useState,
} from "react";

const GET_RECENT_REVIEWS = gql`
    subscription REVIEWS_UPDATED {
        getRecentReviews {
            id
            user {
                name
            }
            item {
                title
            }
            rating
            reviewTxt
            dateCreated
            isDeleted
            isFlagged
        }
    }
`;




const columns: GridColDef[] = [
    {
        field: "id",
        headerName: "ID",
        width: 150,
    },
    {
        field: "username",
        headerName: "Username",
        width: 150,
    },
    {
        field: "itemTitle",
        headerName: "Item Title",
        width: 150,
    },
    {
        field: "reviewTxt",
        headerName: "Review Text",
        width: 450,
    },
    {
        field: "rating",
        headerName: "Rating",
        width: 150,
    },
    {
        field: "dateCreated",
        headerName: "Date Created",
        width: 150,
    },
    {
        field: "isDeleted",
        type: "boolean",
        headerName: "Is Deleted",
        width: 150,
    },
    {
        field: "isFlagged",
        type: "boolean",
        headerName: "Is Flagged",
        width: 150,
    },
];



/**
 * The RecentReviewTableComponent is a functional component that manages the state and behavior of a table displaying recent reviews. 
 * It uses the useState hook to maintain a local state variable, 'recentReviews', which is an array of ReviewTableRow objects. 
 * The useSubscription hook is used to subscribe to the 'GET_RECENT_REVIEWS' subscription from the server. 
 * This subscription updates the recent reviews in real-time. 
 * The loading and error states of the subscription are tracked for conditional rendering.
 */
export default function RecentReviewTableComponent() {
    const [recentReviews, setRecentReviews] = useState<ReviewTableRow[]>([]);

    const {
        loading: GetRecentReviewsLoading,
        error: GetRecentReviewsError,
    } = useSubscription(GET_RECENT_REVIEWS, {
        onData: ({ data }) => {
            const recentReviewsFromGQL = data.data.getRecentReviews;
            console.log("Subscription data received:", recentReviewsFromGQL);
            const reviewsToBeSet: ReviewTableRow[] = recentReviewsFromGQL.map(
                (recentReview: ReviewGQL) => ({
                    id: recentReview.id,
                    username: recentReview.user.name,
                    itemTitle: recentReview.item.title,
                    rating: recentReview.rating,
                    reviewTxt: recentReview.reviewTxt,
                    dateCreated: new Date(
                        recentReview.dateCreated,
                    ).toLocaleDateString(),
                    isDeleted: recentReview.isDeleted,
                    isFlagged: recentReview.isFlagged,
                }),
            );
            setRecentReviews(reviewsToBeSet);
        },
    });

    // if (GetRecentReviewsLoading) return <Typography>Loading...</Typography>;
    // if (GetRecentReviewsError)
    //     return <Typography>Error: {GetRecentReviewsError.message}</Typography>;

    return (
        <section>
            <Typography variant="h4" component={"h2"} sx={{ mb: 3 }}>
                Recent Reviews
            </Typography>
            {GetRecentReviewsLoading ? (
                <p>Loading recent reviews...</p>
            ) : GetRecentReviewsError ? (
                <p>Error loading recent reviews</p>
            ) : (
                <DataGrid
                    sx={{
                        width: "100%",
                        height: 500,
                        boxShadow: 2,
                        border: 2,
                        borderColor: "primary.light",
                        color: "black",
                        background: "white",
                        "& .MuiDataGrid-cell:hover": {
                            color: "primary.main",
                        },
                        "& .MuiDataGrid-columnHeaderTitleContainer": {
                            color: "black",
                        },
                        mb: 5,
                    }}
                    rows={recentReviews}
                    columns={columns}
                />
            )}

        </section>
    );
}
