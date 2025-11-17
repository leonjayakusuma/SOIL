import { ReviewTable } from "@/database/models/review.model";
import { UserTable } from "@/database/models/user.model";
import { Resolvers } from "./__generated__/resolvers-types";
import { pubsub } from "./app";
import SubscriptionWithInitial from "./iter";
import { ItemTable } from "./database/models/item.model";
import { TagTable } from "./database/models/tag.model";
import { getFullItemData } from "./controllers";
import { Op } from "sequelize";
import { ItemTagTable } from "./database/models/itemTag.model";

export let recentReviews: any = [];
export let reviewCountToday: number = 0;
export let meanRatingToday: number = 0;

export async function setBasicReviewInfo() {
    // Gonna use this because editing, and deleting all can be used here
    // And efficiency isn't a concern here so instead of premature optimization I do it like this

    const today = new Date();
    const startOfToday = new Date(today);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);

    const reviews = await ReviewTable.findAll({
        where: {
            dateCreated: {
                // new Date(),
                [Op.between]: [startOfToday, endOfToday],
            },
        },
    });
    reviewCountToday = reviews.length;

    const ratingSum = reviews.reduce((acc, review) => acc + review.rating, 0);
    console.log(ratingSum);
    let meanRating;
    if (reviewCountToday === 0) {
        meanRating = 0;
    } else {
        meanRating = ratingSum / reviews.length;
    }
    console.log(meanRating);
    meanRatingToday = meanRating;
}

export async function reviewsUpdated() {
    await updateRecentReviews();
    // const latestReview = await ReviewTable.findOne({
    //     order: [["dateCreated", "DESC"]],
    // });
    // if (!latestReview) {
    //     return;
    // }

    // meanRatingToday =
    //     (meanRatingToday * reviewCountToday + latestReview.rating) /
    //     reviewCountToday++;
    await setBasicReviewInfo();
    pubsub.publish("REVIEWS_UPDATED", {}); // Just to trigger a subscription update
}

export async function updateRecentReviews() {
    const recentReviewsFromDb = await ReviewTable.findAll({
        include: [
            {
                model: UserTable,
                attributes: ["id", "name", "isBlocked"],
            },
            {
                model: ItemTable,
                attributes: ["title"],
            },
        ],
        order: [["dateCreated", "DESC"]],
        limit: 3,
    });

    const recentReviewsLocal = recentReviewsFromDb.map((review) => ({
        id: review.id,
        user: {
            id: review.userId,
            name: review.user.name,
            isBlocked: review.user.isBlocked,
        },
        item: {
            id: review.itemId,
            title: review.item.title,
        },
        rating: review.rating,
        reviewTxt: review.isDeleted ? "" : review.reviewTxt,
        dateCreated: review.dateCreated.toISOString(),
        isDeleted: review.isDeleted,
        isFlagged: review.isFlagged,
    }));

    recentReviews = recentReviewsLocal;
}

const resolvers: Resolvers = {
    Query: {
        helloWorld(): string {
            return `👋 Hello world! 👋`;
        },
        getItem: async (_, { id }) => {
            const itemFromDb = await ItemTable.findByPk(id, {
                include: [
                    {
                        model: TagTable,
                        attributes: ["name"],
                        through: { attributes: [] },
                    },
                ],
            });
            if (!itemFromDb) {
                throw new Error("Item not found");
            }

            const item = await getFullItemData(itemFromDb);

            return {
                id: item.id,
                title: item.title,
                desc: item.desc,
                price: item.price,
                discount: item.discount,
                tags: item.tags,
                reviewCount: item.reviewCount,
                reviewRating: item.reviewRating,
                isSpecial: item.isSpecial,
                imgUrl: item.imgUrl,
            };
        },
        getAllItems: async () => {
            const itemsFromDb = await ItemTable.findAll({
                include: [
                    {
                        model: TagTable,
                        attributes: ["name"],
                        through: { attributes: [] },
                    },
                ],
            });

            const items = [];
            for (const itemFromDb of itemsFromDb) {
                const item = await getFullItemData(itemFromDb);
                items.push({
                    id: item.id,
                    title: item.title,
                    desc: item.desc,
                    price: item.price,
                    discount: item.discount,
                    tags: item.tags,
                    reviewCount: item.reviewCount,
                    reviewRating: item.reviewRating,
                    isSpecial: item.isSpecial,
                    imgUrl: item.imgUrl,
                });
            }

            return items;
        },
        getFlaggedReviews: async () => {
            const reviews = await ReviewTable.findAll({
                where: { isFlagged: true },
                include: [
                    {
                        model: UserTable,
                        attributes: ["id", "name", "isBlocked"],
                    },
                    {
                        model: ItemTable,
                        attributes: ["title"],
                    },
                ],
            });

            return reviews.map((review) => ({
                id: review.id,
                user: {
                    id: review.userId,
                    name: review.user.name,
                    isBlocked: review.user.isBlocked,
                },
                item: {
                    id: review.itemId,
                    title: review.item.title,
                },
                rating: review.rating,
                reviewTxt: review.isDeleted ? "" : review.reviewTxt,
                dateCreated: review.dateCreated.toISOString(),
                isDeleted: review.isDeleted,
                isFlagged: review.isFlagged,
            }));
        },
        getAllUsers: async () => {
            const users = await UserTable.findAll();
            return users.map((user) => ({
                id: user.id,
                name: user.name,
                isBlocked: user.isBlocked,
            }));
        },
        getReviewCountsPrevDays: async () => {
            // Gets reviews from previous 4 days
            const date = new Date();
            const reviewCounts = [];
            const reviewDates = [];
            console.log(date.toLocaleDateString());

            for (let i = 1; i <= 4; i++) {
                date.setDate(date.getDate() - 1);
                const startOfDay = new Date(date);
                startOfDay.setHours(0, 0, 0, 0);
                const reviewDate =
                    startOfDay.getDate() +
                    "/" +
                    (startOfDay.getMonth() + 1) +
                    "/" +
                    startOfDay.getFullYear();
                const endOfDay = new Date(date);
                endOfDay.setHours(23, 59, 59, 999);
                const reviewsCount = await ReviewTable.count({
                    where: {
                        dateCreated: {
                            [Op.between]: [startOfDay, endOfDay],
                        },
                    },
                });
                reviewCounts.unshift(reviewsCount);
                reviewDates.unshift(reviewDate);
            }

            return {
                dates: reviewDates,
                counts: reviewCounts,
            };
        },
        getMeanRatingPrevDays: async () => {
            // Gets mean rating from previous 4 days
            const date = new Date();
            const meanRatings = [];
            const meanDates = [];

            for (let i = 1; i <= 4; i++) {
                date.setDate(date.getDate() - 1);
                const startOfDay = new Date(date);
                startOfDay.setHours(0, 0, 0, 0);
                const meanDate =
                    startOfDay.getDate() +
                    "/" +
                    (startOfDay.getMonth() + 1) +
                    "/" +
                    startOfDay.getFullYear();
                const endOfDay = new Date(date);
                endOfDay.setHours(23, 59, 59, 999);

                const reviews = await ReviewTable.findAll({
                    where: {
                        dateCreated: {
                            [Op.between]: [startOfDay, endOfDay],
                        },
                    },
                });

                // console.log(reviews.map((review) => review.dataValues.rating));
                const sumRatings = reviews.reduce(
                    (acc, review) => acc + review.rating,
                    0,
                );
                console.log(sumRatings);
                const reviews_count = reviews.length;
                console.log(reviews_count);

                if (reviews_count === 0) continue;

                const meanRating = sumRatings / reviews_count;

                meanRatings.unshift(meanRating);
                meanDates.unshift(meanDate);
            }

            return {
                dates: meanDates,
                means: meanRatings,
            };
        },
    },
    Mutation: {
        deleteReview: async (_, { id }) => {
            const review = await ReviewTable.findByPk(id);
            if (!review) {
                throw new Error("Review not found");
            }

            ReviewTable.update({ isDeleted: true }, { where: { id } });
            return id;
        },
        undeleteReview: async (_, { id }) => {
            const review = await ReviewTable.findByPk(id);
            if (!review) {
                throw new Error("Review not found");
            }

            ReviewTable.update({ isDeleted: false }, { where: { id } });
            return id;
        },
        flagReview: async (_, { flagStatus, id }) => {
            const review = await ReviewTable.findByPk(id);
            if (!review) {
                throw new Error("Review not found");
            }

            ReviewTable.update({ isFlagged: flagStatus }, { where: { id } });
            return id;
        },
        blockUser: async (_, { userId, blockStatus }) => {
            const user = await UserTable.findByPk(userId);
            if (!user) {
                throw new Error("User not found");
            }

            UserTable.update(
                { isBlocked: !blockStatus },
                { where: { id: userId } },
            );
            return userId;
        },
        createItem: async (_, { item }) => {
            const newItem = await ItemTable.create(
                {
                    title: item.title,
                    description: item.desc,
                    price: item.price,
                    discount: item.discount,
                    isSpecial: item.isSpecial,
                    imgUrl: item.imgUrl,
                },
                { returning: true },
            );

            for (const tag of item.tags) {
                const tagFromDb = await TagTable.findOne({
                    where: { name: tag },
                });
                if (tagFromDb) {
                    // ignore invalid tags
                    await ItemTagTable.create({
                        itemId: newItem.id,
                        tagName: tagFromDb.name,
                    });
                }
            }

            return newItem.id;
        },
        editItem: async (_, { id, item }) => {
            const itemFromDb = await ItemTable.findByPk(id);
            if (!itemFromDb) {
                throw new Error("Item not found");
            }

            await ItemTable.update(
                {
                    title: item.title,
                    description: item.desc,
                    price: item.price,
                    discount: item.discount,
                    isSpecial: item.isSpecial,
                    imgUrl: item.imgUrl,
                },
                { where: { id } },
            );

            

            await ItemTagTable.destroy({ 
                where: {
                    itemId: id
                }
            })

            console.log(item.tags)

            for (let tag of item.tags) {
                tag = tag.trim()
                const foundTag = await TagTable.findOne({
                   where: { name: tag },
                });

                // console.log(foundTag, tag)
                if (foundTag) {
                    console.log("Gone here")
                    await ItemTagTable.create(
                        {
                            itemId: id,
                            tagName: tag
                        }
                    )
                }
            }

            // for (const tag in item.tags) {
            //     await ItemTagTable.findOrCreate({
            //         where: {
            //             itemId: id,
            //             tagName: tag
            //         }
            //     })
            // }

            // const dbTagsSet = new Set(existingItemTagsFromDB.map(itemTag => itemTag.tagName));
            // const clientTagsSet = new Set(item.tags);
            
            // const DB_minus_Client = new Set([...dbTagsSet].filter(tag => !clientTagsSet.has(tag)));
            // const Client_minus_DB = new Set([...clientTagsSet].filter(tag => !dbTagsSet.has(tag)));

            // console.log("client", clientTagsSet);
            // console.log("db", dbTagsSet);
            // console.log("db - client", DB_minus_Client);
            // console.log("client - db", Client_minus_DB);

            // DB_minus_Client.forEach((tag) => {
            //     ItemTagTable.destroy({
            //         where: {
            //             itemId: id,
            //             tagName: tag
            //         }
            //     })
            // })

            // Client_minus_DB.forEach((tag) => {
            //     ItemTagTable.findOrCreate({
            //         where: {
            //             itemId: id,
            //             tagName: tag
            //         }
            //     })
            // })

            return id;
        },
        deleteItem: async (_, { id }: { id: number }) => {
            const item = await ItemTable.findByPk(id);
            if (!item) {
                throw new Error("Item not found");
            }

            await ItemTable.destroy({ where: { id } });
            return id;
        },
    },
    Subscription: {
        getRecentReviews: {
            // https://github.com/dotansimha/graphql-code-generator/issues/7197
            subscribe: () =>
                new SubscriptionWithInitial(
                    recentReviews,
                    pubsub.asyncIterator(["REVIEWS_UPDATED"]),
                ),
            resolve: () => recentReviews,
        },
        getReviewCountToday: {
            subscribe: () =>
                new SubscriptionWithInitial(
                    reviewCountToday,
                    pubsub.asyncIterator(["REVIEWS_UPDATED"]),
                ),
            resolve: () => reviewCountToday,
        },
        getMeanRatingToday: {
            subscribe: () =>
                new SubscriptionWithInitial(
                    meanRatingToday,
                    pubsub.asyncIterator(["REVIEWS_UPDATED"]),
                ),
            resolve: () => meanRatingToday,
        },
    },
};

export default resolvers;
