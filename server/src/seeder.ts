import fs from "fs";
import Papa from "papaparse";
import { ItemTagTable } from "./database/models/itemTag.model";
import { ItemTable } from "./database/models/item.model";
import { TagTable } from "./database/models/tag.model";
import { UserTable } from "./database/models/user.model";
import { RecipeTable } from "./database/models/recipe.model";
import { ReviewTable } from "./database/models/review.model";
import bcrypt from "bcrypt";
import { IngredientTable } from "./database/models/ingredient.model";
import { RecipeIngredientTable } from "./database/models/recipeIngredient.model";
import { InstructionTable } from "./database/models/instruction.model";
import { ActivityLevelTable } from "./database/models/activityLevel.model";
import { HealthGoalTable } from "./database/models/healthGoal.model";
import { DietaryPreferenceTable } from "./database/models/dietaryPreference.model";
import { sequelize } from "./database";

type ItemCSVRowType = {
    id: string;
    title: string;
    desc: string;
    tags: string;
    price: string;
    discount: string;
};

type RecipeCSVRowType = {
    id: string;
    name: string;
    calories: string;
    carbs: string;
    fat: string;
    protein: string;
    ingredients: string;
    instructions: string;
    link: string;
};

export async function populateDb() {
    await addOtherData();
    await addItems();
    await setSpecialItemsIfNoneExist();
    await addRecipes();
    await addDummyUsers();
    await addDummyReviews();
}

async function addOtherData() {
    const activityLevelNames = ["low", "med", "high"];
    const healthGoalNames = [
        "weight loss",
        "health improvements",
        "muscle gain",
    ];
    const dietaryPreferenceNames = ["any", "vegetarian", "vegan"];

    for (const activityLevelName of activityLevelNames) {
        await ActivityLevelTable.findOrCreate({
            where: { name: activityLevelName },
        });
    }

    for (const healthGoalName of healthGoalNames) {
        await HealthGoalTable.findOrCreate({
            where: { name: healthGoalName },
        });
    }

    for (const dietaryPreferenceName of dietaryPreferenceNames) {
        await DietaryPreferenceTable.findOrCreate({
            where: { name: dietaryPreferenceName },
        });
    }
}

async function addItems() {
    // Only do this if the table is empty
    const itemsCount = await ItemTable.count();
    if (itemsCount > 0) {
        console.log("Items and tags already exist in the database.");
        return;
    }
    const fileStream = fs.createReadStream("items.csv");

    // Since PapaParse is asynchronous, we need to use a promise
    // So I use resolve and reject
    return new Promise<void>((resolve, reject) => {
        Papa.parse(fileStream, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const items = results.data as ItemCSVRowType[];

                try {
                    for (const item of items) {
                        const newItem = await ItemTable.create({
                            title: item.title,
                            description: item.desc,
                            price: parseFloat(item.price),
                            discount: parseInt(item.discount),
                        });

                        const tags = item.tags.split(",");
                        for (const tagName of tags) {
                            const [tag] = await TagTable.findOrCreate({
                                where: { name: tagName.trim() },
                            });

                            await ItemTagTable.findOrCreate({
                                where: {
                                    itemId: newItem.id,
                                    tagName: tag.name,
                                },
                            });
                        }
                    }
                    console.log("Items and tags imported successfully.");
                    resolve();
                } catch (error) {
                    console.error("Error inserting data:", error);
                    reject("Error inserting data:" + error);
                }
            },
        });
    });
}

async function setSpecialItemsIfNoneExist() {
    const specialItems = await ItemTable.findAll({
        where: { isSpecial: true },
    });

    if (specialItems.length === 0) {
        // Choose 8 items randomly
        const specialItems = await ItemTable.findAll({
            order: sequelize.random(),
            limit: 8,
        });

        for (const item of specialItems) {
            item.isSpecial = true;
            await item.save();
        }
    }
}

async function addRecipes() {
    // Only do this if the table is empty
    const recipeCount = await RecipeTable.count();
    if (recipeCount > 0) {
        console.log("Recipes already exist in the database.");
        return;
    }

    const fileStream = fs.createReadStream("recipes.csv");

    // Since PapaParse is asynchronous, we need to use a promise
    // So I use resolve and reject
    return new Promise<void>((resolve, reject) => {
        Papa.parse(fileStream, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const recipes = results.data as RecipeCSVRowType[];

                try {
                    for (const recipe of recipes) {
                        const ingredients: string[] = [];
                        const instructions: string[] = [];

                        const newRecipe = await RecipeTable.create({
                            name: recipe.name,
                            calories: parseFloat(recipe.calories),
                            carbs: parseFloat(recipe.carbs),
                            fat: parseFloat(recipe.fat),
                            protein: parseFloat(recipe.protein),
                            link: recipe.link,
                        });

                        const ingredientsList = recipe.ingredients.split(".");
                        // Remove the last empty string if it exists
                        if (
                            ingredientsList[ingredientsList.length - 1] === ""
                        ) {
                            ingredientsList.pop();
                        }
                        for (const ingredient of ingredientsList) {
                            ingredients.push(ingredient);
                        }

                        const instructionsList = recipe.instructions.split(".");
                        if (
                            instructionsList[instructionsList.length - 1] === ""
                        ) {
                            instructionsList.pop();
                        }
                        for (const instruction of instructionsList) {
                            instructions.push(instruction);
                        }

                        console.log("Ingredients: ", ingredients);
                        console.log("Instructions: ", instructions);

                        // Bulk create in Ingredient table if exits only
                        await IngredientTable.bulkCreate(
                            ingredients.map((ingredient) => ({
                                name: ingredient,
                            })),
                            {
                                ignoreDuplicates: true,
                            },
                        );

                        // Bulk create in RecipeIngredient table including the recipeId
                        await RecipeIngredientTable.bulkCreate(
                            ingredients.map((ingredient) => ({
                                recipeId: newRecipe.id,
                                ingredientName: ingredient,
                            })),
                        );

                        // Bulk create in Instruction table including the recipeId, and stepNo being the index + 1
                        await InstructionTable.bulkCreate(
                            instructions.map((instruction, index) => ({
                                recipeId: newRecipe.id,
                                stepNo: index + 1,
                                instruction,
                            })),
                        );
                    }
                    console.log("Recipes imported successfully.");
                    resolve();
                } catch (error) {
                    console.error("Error inserting data:", error);
                    reject("Error inserting data:" + error);
                }
            },
        });
    });
}

async function addDummyUsers() {
    const users: { name: string; email: string; pswd: string }[] = [
        {
            name: "a",
            email: "a@a.com",
            pswd: "a",
        },
        {
            name: "admin",
            email: "b@b.com",
            pswd: "bB!12345",
        },
        {
            name: "test",
            email: "test@test.com",
            pswd: "test",
        },
    ];

    for (const user of users) {
        const saltRounds = 10; // Default salt rounds recommended
        const pswdHash = await bcrypt.hash(user.pswd, saltRounds);

        await UserTable.findOrCreate({
            where: {
                name: user.name,
            },
            defaults: {
                name: user.name,
                email: user.email,
                pswdHash,
            },
        });
    }
}

async function addDummyReviews() {
    const userCount = await UserTable.count();
    const itemCount = await ItemTable.count();

    if (userCount === 0 || itemCount === 0) {
        console.error("No users or items available to generate reviews.");
        return;
    }

    const reviewCount = await ReviewTable.count();
    if (reviewCount > 0) {
        return;
    }

    const numReviews = 30;

    for (let itemId = 1; itemId <= itemCount; ++itemId) {
        for (let j = 0; j < numReviews; ++j) {
            const userId = Math.floor(Math.random() * userCount) + 1;
            const rating = Math.round(Math.random() * 5 * 4) / 4; // Make sure rating increases in 0.25
            const includeReviewTxt = Math.random() > 0.1;

            const reviewData = {
                userId,
                itemId,
                rating,
                reviewTxt: includeReviewTxt ? `Review ${j}` : undefined,
            };

            try {
                ReviewTable.create(reviewData);
            } catch (error) {
                console.error("Error adding review: ", error);
            }
        }
    }
}
