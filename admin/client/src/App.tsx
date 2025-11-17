// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
import ItemTableComponent from "./components/ItemTable";
import FlaggedReviewTableComponent from "./components/FlaggedReviewTable";
import UserTableComponent from "./components/UserTable";
import RecentReviewTableComponent from "./components/RecentReviewTable";
import ReviewMeanGraph from "./components/ReviewMeanGraph";
import ReviewCountGraph from "./components/ReviewCountGraph";

function App() {
    return (
        <main className=" p-16">
            <h1 className=" mb-10 text-5xl font-bold">SOIL Admin Dashboard</h1>
            <section className="flex flex-col gap-y-10">
                <UserTableComponent />
                <ItemTableComponent />
                <FlaggedReviewTableComponent />
                <RecentReviewTableComponent />
                <section className="flex justify-between w-full gap-10 max-lg:flex-col">
                    <ReviewCountGraph />
                    <ReviewMeanGraph />
                </section>

            </section>
        </main>
    );
}

export default App;
