import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";
import { UserTable } from "./models/user.model";
import { CartItemTable } from "./models/cartItem.model";
import { ItemTable } from "./models/item.model";
import { TagTable } from "./models/tag.model";
import { PersonalInfoTable } from "./models/personalInfo.model";
import { ActivityLevelTable } from "./models/activityLevel.model";
import { HealthGoalTable } from "./models/healthGoal.model";
import { DietaryPreferenceTable } from "./models/dietaryPreference.model";
import { RecipeTable } from "./models/recipe.model";
import { InstructionTable } from "./models/instruction.model";
import { IngredientTable } from "./models/ingredient.model";
import { RecipeIngredientTable } from "./models/recipeIngredient.model";
import { RefreshTokenTable } from "./models/refreshToken.model";
import { ItemTagTable } from "./models/itemTag.model";
import { ReviewTable } from "./models/review.model";
import { FollowTable } from "./models/follow.model";

dotenv.config({ path: "../.env" });
const DATABASE = process.env.DB_NAME;
const USERNAME = process.env.DB_USER;
const PASSWORD = process.env.DB_PASS;
const HOST = process.env.DB_HOST;

if (!DATABASE) {
    console.error("No database name found in .env file");
    process.exit(1);
}
if (!USERNAME) {
    console.error("No database username found in .env file");
    process.exit(1);
}
if (!PASSWORD) {
    console.error("No database password found in .env file");
    process.exit(1);
}
if (!HOST) {
    console.error("No database host found in .env file");
    process.exit(1);
}

export const sequelize = new Sequelize({
    database: DATABASE,
    username: USERNAME,
    password: PASSWORD,
    host: HOST,
    dialect: "mysql",
    dialectOptions: {
        sql_mode: "STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION"
    },
    timezone: "+00:00",
    models: [
        UserTable,
        CartItemTable,
        ItemTable,
        TagTable,
        ItemTagTable,
        PersonalInfoTable,
        ActivityLevelTable,
        HealthGoalTable,
        DietaryPreferenceTable,
        RecipeTable,
        InstructionTable,
        IngredientTable,
        RecipeIngredientTable,
        RefreshTokenTable,
        ReviewTable,
        FollowTable,
    ],
});
