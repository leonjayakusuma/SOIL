import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

if (!process.env.SERVERPORT) {
    console.error(
        "One or more environment variables are not set. Please refer sample.env for the required format.",
    );
    process.exit(1);
}

export const serverUrl = `http://localhost:${process.env.SERVERPORT}`;
