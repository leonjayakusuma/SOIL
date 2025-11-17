import { gql, useQuery, useSubscription } from "@apollo/client";
import { Typography } from "@mui/material";
import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

type ReviewsCountPerDay = {
    counts: number[],
    dates: string[]
}

const GET_REVIEWS_COUNT_PREV_DAYS = gql`
    query GetReviewCountsPrevDays {
        getReviewCountsPrevDays {
            dates
            counts
        }
    }
`

const GET_REVIEW_COUNT_TODAY = gql`
    subscription Subscription {
        getReviewCountToday
    }
`

const reviewCountsOptions = {
    // maintainAspectRatio: false,
    responsive: true,
    plugins: {
        legend: {
            position: 'top' as const,
        },
        title: {
            display: true,
            text: 'Review Counts',
            font: {
                size: 20
            }
        },

    },
}

/**
 * The ReviewCountGraph component is a functional component that manages the state and behavior of a graph displaying the count of reviews. 
 * It uses the useState hook to maintain local state variables for 'reviewCountDates', 'reviewCounts', and 'reviewCountToday'. 
 * The useSubscription hook is used to subscribe to the 'GET_REVIEW_COUNT_TODAY' subscription from the server. 
 * This subscription updates the review count for the current day in real-time. 
 * The loading and error states of the subscription are tracked for conditional rendering.
 */
export default function ReviewCountGraph() {
    const [reviewCountDates, setReviewCountDates] = useState<string[]>(["", "", ""]);
    const [reviewCounts, setReviewCounts] = useState<number[]>([0, 0, 0]);
    const [reviewCountToday, setReviewCountToday] = useState<number>(0);

    const {
        loading: GetReviewCountTodayLoading,
        error: GetReviewCountTodayError,
    } = useSubscription(GET_REVIEW_COUNT_TODAY, {
        onData: ({ data }) => {
            const reviewCountTodayGQL = data.data.getReviewCountToday;
            console.log("Subscription data received:", reviewCountTodayGQL);
            setReviewCountToday(reviewCountTodayGQL);
        },
    });

    const {
        loading: GetReviewCountsLoading,
        error: GetReviewCountsError,
        data: getReviewCountsData
    } = useQuery(GET_REVIEWS_COUNT_PREV_DAYS);

    useEffect(() => {
        if (getReviewCountsData && getReviewCountsData.getReviewCountsPrevDays) {
            const reviewCountsPerDayGQL: ReviewsCountPerDay = getReviewCountsData.getReviewCountsPrevDays;
            const reviewCountsDatesGQL = reviewCountsPerDayGQL.dates;
            const reviewCountsGQL = reviewCountsPerDayGQL.counts;
            setReviewCountDates(reviewCountsDatesGQL);
            setReviewCounts(reviewCountsGQL);
            // setReviewCountsPrevDays(getReviewCountsData.getReviewCountsPrevDays);
        }
    }, [getReviewCountsData])

    return (
        <section className="w-1/2 max-lg:w-full">
            {
                GetReviewCountsLoading ? <p>Loading reviews count...</p> :
                    GetReviewCountsError ? <p>Error loading reviews count...</p> :
                        <div className="mb-10">
                            <Typography variant="h4" component="h2">Review Counts</Typography>
                            <div className="bg-[white] mb-10 mt-5 h-80 w-full">
                                <Line
                                    // height={"900%"}
                                    options={reviewCountsOptions}
                                    datasetIdKey='id'
                                    data={{
                                        labels: reviewCountDates,
                                        datasets: [
                                            {
                                                label: 'Review Counts',
                                                data: reviewCounts,
                                                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                                                borderColor: 'rgb(75, 192, 192)',
                                            }
                                        ],
                                    }}
                                />
                            </div>
                        </div>
            }
            {GetReviewCountTodayLoading ? <p>Loading review count today...</p> :
                GetReviewCountTodayError ? <p>Error loading review count today...</p> :
                    <Typography variant="h5" component="h3">Review Count Today: {reviewCountToday}</Typography>
            }
        </section>
    )
}

