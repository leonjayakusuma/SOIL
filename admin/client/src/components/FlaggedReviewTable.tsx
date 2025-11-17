import { DataGrid } from "@mui/x-data-grid/DataGrid/DataGrid";
import { GridActionsCellItem } from "@mui/x-data-grid/components/cell/GridActionsCellItem";
import { GridColDef } from "@mui/x-data-grid/models/colDef/gridColDef";
import DeleteIcon from "@mui/icons-material/Delete";
import UnarchiveOutlinedIcon from '@mui/icons-material/UnarchiveOutlined';
import { useEffect, useState } from "react";
import { GridRowId } from "@mui/x-data-grid/models/gridRows";
// import { Review } from "@shared/types";
import { useQuery } from "@apollo/client/react/hooks/useQuery";
import { gql } from "@apollo/client/core";
import { useMutation } from "@apollo/client/react/hooks/useMutation";
import { Typography } from "@mui/material";
import { ReviewTableRow, ReviewGQL } from "@shared/types";

const generateDummyReviews = (count: number): ReviewTableRow[] => {
    const reviews: ReviewTableRow[] = [];
    for (let i = 0; i < count; i++) {
        reviews.push({
            id: i,
            username: `User ${i}`,
            itemTitle: `Item ${i}`,
            rating: parseFloat((Math.random() * 5).toFixed(1)),
            reviewTxt: `This is review ${i}`,
            dateCreated: new Date().toISOString(),
            isDeleted: false,
            isFlagged: false,
        });
    }
    return reviews;
}

const GET_FLAGGED_REVIEWS = gql`
    query GetFlaggedReviews {
        getFlaggedReviews {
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
`

const DELETE_REVIEW = gql`
    mutation DeleteReview($deleteReviewId: Int!) {
        deleteReview(id: $deleteReviewId)
    }
`

const UNDELETE_REVIEW = gql`
    mutation UndeleteReview($undeleteReviewId: Int!) {
        undeleteReview(id: $undeleteReviewId)
    } 
`

/**
 * The FlaggedReviewTableComponent is a functional component that manages the state and behavior of a table displaying flagged reviews. 
 * It uses the useState hook to maintain a local state variable, 'reviews', which is an array of ReviewTableRow objects. 
 * The useQuery hook is used to fetch all flagged reviews from the server, and the useMutation hook is used to delete and undelete reviews. 
 * The 'deleteReview' and 'undeleteReview' mutations take a review ID as a parameter. 
 * The loading and error states of both the query and mutations are tracked for conditional rendering. 
 * The 'handleDeleteClick' function is used to handle the click event on the delete button for each review.
 */
export default function FlaggedReviewTableComponent() {
    const [reviews, setReviews] = useState<ReviewTableRow[]>(generateDummyReviews(6) as ReviewTableRow[])
    const { loading: GetReviewLoading, error: GetReviewError, data } = useQuery(GET_FLAGGED_REVIEWS);
    const [deleteReview, { loading: DeleteReviewLoading, error: DeleteReviewError }] = useMutation(DELETE_REVIEW);
    const [undeleteReview, { loading: UndeleteReviewLoading, error: UndeleteReviewError }] = useMutation(UNDELETE_REVIEW);

    const handleDeleteClick = (id: GridRowId) => () => {
        deleteReview({
            variables: {
                deleteReviewId: id
            }
        }).then((data) => {
            const deletedReviewId = data.data.deleteReview;
            setReviews(prevReviews => prevReviews.map((review: ReviewTableRow) =>
                review.id === deletedReviewId ? { ...review, isDeleted: true } : review
            ));
        })

        console.log("Review with id ", id, "has been deleted")
    };

    const handleUndeleteClick = (id: GridRowId) => () => {
        undeleteReview({
            variables: {
                undeleteReviewId: id
            }
        }).then((data) => {
            const undeletedReviewId = data.data.undeleteReview;
            setReviews(prevReviews => prevReviews.map((review: ReviewTableRow) =>
                review.id === undeletedReviewId ? { ...review, isDeleted: false } : review
            ));
        })

        console.log("Review with id ", id, "has been undeleted")
    }

    useEffect(() => {
        if (data && data.getFlaggedReviews) {
            const reviewsFromGQL: ReviewGQL[] = data.getFlaggedReviews;
            console.log(reviewsFromGQL);
            const reviewsToBeSet: ReviewTableRow[] = reviewsFromGQL.map((review) => ({
                id: review.id,
                username: review.user.name,
                itemTitle: review.item.title,
                rating: review.rating,
                reviewTxt: review.reviewTxt,
                dateCreated: new Date(review.dateCreated).toLocaleDateString(),
                isDeleted: review.isDeleted,
                isFlagged: review.isFlagged
            }));
            setReviews(reviewsToBeSet);
        }
    }, [data])

    const columns: GridColDef[] = [
        {
            field: "id",
            headerName: "ID",
            width: 150
        },
        {
            field: "username",
            headerName: "Username",
            width: 150
        },
        {
            field: "itemTitle",
            headerName: "Item Title",
            width: 150
        },
        {
            field: "reviewTxt",
            headerName: "Review Text",
            width: 450
        },
        {
            field: "rating",
            headerName: "Rating",
            width: 150
        },
        {
            field: "dateCreated",
            headerName: "Date Created",
            width: 150
        },
        {
            field: "isDeleted",
            type: "boolean",
            headerName: "Is Deleted",
            width: 150
        },
        {
            field: "isFlagged",
            type: "boolean",
            headerName: "Is Flagged",
            width: 150
        },

        // { field: 'email', headerName: "Email", width: 300 },
        // { field: 'dateJoined', headerName: "Date Joined", width: 150 },

        {
            field: "actions",
            type: "actions",
            headerName: "Actions",
            width: 150,
            cellClassName: "actions",
            getActions: (params) => {
                const { id, isDeleted } = params.row;
                if (!isDeleted) {
                    return [
                        <GridActionsCellItem
                            label="Delete"
                            sx={{
                                color: "red"
                            }}
                            icon={<DeleteIcon />}
                            onClick={handleDeleteClick(id)}
                        />
                    ]
                } else {
                    return [
                        <GridActionsCellItem
                            label="Undelete"
                            sx={{
                                color: "green"
                            }}
                            icon={<UnarchiveOutlinedIcon />}
                            onClick={handleUndeleteClick(id)}
                        />,
                    ];
                }

            },
        },
    ];

    return (
        <section>
            <Typography variant="h4" component={"h2"} sx={{ mb: 3 }}>Flagged Reviews</Typography>
            {
                DeleteReviewLoading ? <p>Deleting review...</p> :
                    DeleteReviewError ? <p> Error Deleting Review: {DeleteReviewError.message} </p> :
                        null
            }
            {
                UndeleteReviewLoading ? <p>Deleting review...</p> :
                    UndeleteReviewError ? <p> Error Deleting Review: {UndeleteReviewError.message} </p> :
                        null
            }
            {
                GetReviewLoading ? <p>Loading flagged reviews...</p> :
                    GetReviewError ? <p> Error Get Flagged Reviews: {GetReviewError.message} </p> :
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
                                mb: 5
                            }}
                            rows={reviews}
                            columns={columns}
                        />
            }
        </section>
    )
}