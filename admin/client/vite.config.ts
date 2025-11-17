import { defineConfig } from "vite";
import { resolve } from "path";
import react from "@vitejs/plugin-react-swc";
import dotenv from "dotenv";
dotenv.config({ path: "../../.env" });

try {
    var ADMINCLIENTPORT = process.env.ADMINCLIENTPORT;
} catch (_) {
    console.error("No ClIENTPORT found in .env file");
    process.exit(1);
}

try {
    var SERVERPORT = process.env.SERVERPORT;
} catch (_) {
    console.error("No SERVERPORT found in .env file");
    process.exit(1);
}

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": resolve(__dirname, "src"),
            "@shared": resolve(__dirname, "../../shared"),
        },
    },
    server: {
        port: parseInt(ADMINCLIENTPORT ?? ""),
        strictPort: true,
        proxy: {
            "/graphql": {
                target: `http://localhost:${SERVERPORT}`,
                changeOrigin: true,
                // rewrite: (path) => path.replace(/^\/api/, ""),
                secure: false,
            },
            "/subscriptions": {
                target: `ws://localhost:${SERVERPORT}`,
                ws: true,
                changeOrigin: true,
                secure: false,
            },
        },
    },
});
