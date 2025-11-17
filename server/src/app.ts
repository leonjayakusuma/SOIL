import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { sequelize } from "./database";
import { router, protectedRouter } from "./routes/";
import { populateDb } from "./seeder";
import jwt from "jsonwebtoken";
import gql from "graphql-tag";
import { readFileSync } from "fs";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { createServer } from "http";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { WebSocketServer } from "ws";
import { useServer } from "graphql-ws/lib/use/ws";
import resolvers, {
    setBasicReviewInfo,
    updateRecentReviews,
} from "./resolvers";
import { PubSub } from "graphql-subscriptions";

dotenv.config({ path: "../.env" });
const { JWT_SECRET, SERVERPORT } = process.env;

if (!JWT_SECRET || !SERVERPORT) {
    console.error(
        "One or more environment variables are not set. Please refer sample.env for the required format.",
    );
    process.exit(1);
}

// Checks for the accessToken
const jwtValidator = (req: Request, res: Response, next: NextFunction) => {
    const accessToken = req.headers.authorization?.split(" ")[1]; // Using Bearer token because it's standard
    if (!accessToken) {
        return res.status(401).json({ msg: "No accessToken provided" });
    }
    try {
        jwt.verify(accessToken, JWT_SECRET as jwt.Secret);
    } catch {
        return res.status(401).json({ msg: "Invalid accessToken" });
    }
    req.body.accessToken = accessToken;
    next();
}; // I don't directly attach the id because another check being done is safer in case during development I add a route to router instead of protectedRouter

export const pubsub = new PubSub();

(async function () {
    const app = express();
    const httpServer = createServer(app);
    const typeDefs = gql(
        readFileSync("src/schema.graphql", { encoding: "utf-8" }),
    );
    const schema = makeExecutableSchema({ typeDefs, resolvers });

    // WebSocket server for subscriptions
    const wsServer = new WebSocketServer({
        server: httpServer,
        path: "/subscriptions",
    });
    console.log(wsServer.address())
    const serverCleanup = useServer({ schema }, wsServer);

    // Apollo server for HTTP queries and mutations
    const server = new ApolloServer({
        schema,
        plugins: [
            ApolloServerPluginDrainHttpServer({ httpServer }),
            {
                async serverWillStart() {
                    return {
                        async drainServer() {
                            await serverCleanup.dispose();
                        },
                    };
                },
            },
        ],
    });
    await server.start();

    app.use(
        cors({
            origin: [
                `http://localhost:${process.env.CLIENTPORT}`,
                `http://localhost:${process.env.ADMINCLIENTPORT}`,
            ], // CORS for security
            optionsSuccessStatus: 200, // Necessary for legacy browsers apparently
        }),
    );
    app.use(express.json());

    // GraphQL endpoint for HTTP queries and mutations
    app.use(
        "/graphql",
        cors<cors.CorsRequest>({
            origin: `http://localhost:${process.env.ADMINCLIENTPORT}`,
            optionsSuccessStatus: 200,
        }),
        expressMiddleware(server),
    );

    // Routes
    app.use("/api", router);
    app.use("/api", jwtValidator, protectedRouter);

    httpServer.listen(SERVERPORT, async () => {
        console.log("Initializing the server\n");
        try {
            console.log("Trying to connect to the database.");
            await sequelize.authenticate();
            console.log("Connection has been established successfully.\n");

            console.log("Synchronizing all models.");
            await sequelize.sync({ alter: true });
            console.log("All models were synchronized successfully.\n");

            console.log(
                "Attempting to populate the db with initial information.",
            );
            await populateDb();
            console.log("Initial information populated successfully.\n");

            console.log("Creating recent reviews");
            await updateRecentReviews();
            await setBasicReviewInfo();
            console.log("Recent reviews created successfully.\n");

            console.log("Creating event to delete expired tokens every hour.");
            deleteRefreshTokens();
            setInterval(deleteRefreshTokens, 1000 * 60 * 60); // Every hour
            console.log("Event created successfully.\n");

            console.log(`Server is running on http://localhost:${SERVERPORT}`);
        } catch (error) {
            console.error("Server error: ", error);
        }
    });

    function deleteRefreshTokens() {
        sequelize.query("DELETE FROM RefreshTokens WHERE expiration < NOW();");
    }
})();
