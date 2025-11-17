import { useQuery } from "@apollo/client/react/hooks/useQuery"
import Typography from "@mui/material/Typography/Typography"
import { useEffect, useState } from "react"
import { Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { gql, useSubscription } from "@apollo/client";
Chart.register(...registerables);

type ReviewsMeanPerDay = {
    means: number[],
    dates: string[]
}

const reviewMeansOptions = {
    responsive: true,
    plugins: {
        legend: {
            position: 'top' as const,
        },
        title: {
            display: true,
            text: 'Review Means',
            font: {
                size: 20
            }
        },
    },
}

const GET_REVIEWS_MEAN_PREV_DAYS = gql`
    query GetMeanRatingPrevDays {
        getMeanRatingPrevDays {
            dates
            means
        }
    }
`

const GET_REVIEW_MEAN_TODAY = gql`
    subscription Subscription {
        getMeanRatingToday
    }

`


/**
 * The ReviewMeanGraph component is a functional component that manages the state and behavior of a graph displaying the mean review scores. 
 * It uses the useState hook to maintain local state variables for 'reviewMeans', 'reviewMeanDates', and 'reviewMeanToday'. 
 * The useSubscription hook is used to subscribe to the 'getMeanRatingToday' subscription from the server. 
 * This subscription updates the mean review score for the current day in real-time. 
 * The loading and error states of the subscription are tracked for conditional rendering.
 */
const ReviewMeanGraph = () => {
    const [reviewMeans, setReviewMeans] = useState<number[]>([0.1, 0.1, 0.1]);
    const [reviewMeanDates, setReviewMeanDates] = useState<string[]>(["", "", ""])
    const [reviewMeanToday, setReviewMeanToday] = useState<number>(0);

    const {
        loading: GetReviewMeanTodayLoading,
        error: GetReviewMeanTodayError,
    } = useSubscription(GET_REVIEW_MEAN_TODAY, {
        onData: ({ data }) => {
            console.log(data);
            console.log(data.data);
            const reviewMeanTodayGQL = parseFloat(data.data.getMeanRatingToday.toFixed(2));
            console.log("Subscription data received:", reviewMeanTodayGQL);
            setReviewMeanToday(reviewMeanTodayGQL);
        },
    });

    const {
        loading: GetReviewMeansLoading,
        error: GetReviewMeansError,
        data: getReviewMeansData
    } = useQuery(GET_REVIEWS_MEAN_PREV_DAYS);

    useEffect(() => {
        if (getReviewMeansData && getReviewMeansData.getMeanRatingPrevDays) {
            const reviewMeansPerDayGQL: ReviewsMeanPerDay = getReviewMeansData.getMeanRatingPrevDays;
            const reviewMeansDatesGQL = reviewMeansPerDayGQL.dates;
            const reviewMeansGQL = reviewMeansPerDayGQL.means;
            setReviewMeanDates(reviewMeansDatesGQL);
            setReviewMeans(reviewMeansGQL);
        }
    }, [getReviewMeansData])

    return (
        <section className="w-1/2 max-lg:w-full">
            {
                GetReviewMeansLoading ? <p>Loading reviews mean...</p> :
                    GetReviewMeansError ? <p>Error loading reviews mean...</p> :
                        <div className="mb-5">
                            <Typography variant="h4" component="h2">Review Means</Typography>
                            <div className="bg-[white] mb-10 mt-5 h-80">
                                <Line
                                    options={reviewMeansOptions}
                                    title="Hello"
                                    datasetIdKey='id'
                                    data={{
                                        labels: reviewMeanDates,
                                        datasets: [
                                            {
                                                label: 'Review Means',
                                                data: reviewMeans,
                                            }
                                        ],
                                    }}
                                />
                            </div>
                        </div>
            }
            {GetReviewMeanTodayLoading ? <p>Loading review mean today...</p> :
                GetReviewMeanTodayError ? <p>Error loading review mean today...</p> :
                    <Typography variant="h5" component="h3">Review Mean Today: {reviewMeanToday}</Typography>
            }
        </section>
    )
}

export default ReviewMeanGraph;