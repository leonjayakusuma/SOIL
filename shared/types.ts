export type Tokens = {
    accessToken: string;
    refreshToken: string;
};

export interface Item {
    id: number;
    title: string;
    desc: string;
    tags: string[];
    price: number;
    discount: number;
    reviewRating: number;
    reviewCount: number;
    isSpecial: boolean;
    imgUrl?: string;
}

export type Review = {
    id: number;
    userId: number;
    userName: string;
    itemId: number;
    rating: number;
    reviewTxt?: string;
    dateCreated: string;
    isDeleted: boolean;
    isFlagged: boolean;
};

export type ReviewTableRow = {
    id: number;
    username: string;
    itemTitle: string;
    rating: number;
    reviewTxt: string;
    dateCreated: string;
    isDeleted: boolean;
    isFlagged: boolean;

}

export type ReviewGQL = {
    id: number;
    user: { name: string };
    item: { title: string };
    rating: number;
    reviewTxt: string;
    dateCreated: string;
    isDeleted: boolean;
    isFlagged: boolean;
}

export type ProfileInfo = {
    id: number;
    name: string;
    email: string;
    dateJoined: string;
};

export interface PublicUserInfo {
    id: number;
    name: string;
    dateJoined: string;
}

export interface UserPageInfo extends PublicUserInfo {
    reviews: UserReview[];
    numReviews: number;
    meanRating: number;
}

export type UserReview = {
    reviewId: number;
    itemId: number;
    itemName: string;
    rating: number;
    reviewTxt?: string;
    dateCreated: string;
    isDeleted: boolean;
};

export type PersonalInfo = {
    sex: "male" | "female";
    age: number;
    weight: number;
    weightGoal: number;
    weightGainPerWeek: number;
    height: number;
    bodyFatPerc: number;
    activityLevel: "low" | "med" | "high";
    dietaryPreference: "any" | "vegetarian" | "vegan";
    healthGoal: "weight loss" | "health improvements" | "muscle gain";
};

export type CartItem = {
    item: Omit<
        Item,
        "desc" | "tags" | "reviewRating" | "reviewCount" | "isSpecial"
    >;
    subTotal?: number;
    quantity: number;
};

export type Recipe = {
    id: number;
    name: string;
    calories: number;
    carbs: number;
    fat: number;
    protein: number;
    ingredients: string[];
    instructions: string[];
    link: string;
};
