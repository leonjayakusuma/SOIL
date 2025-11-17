/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { resolve } from "path";
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

try {
    var CLIENTPORT = process.env.CLIENTPORT;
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
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./vitest.setup.ts'],
        reporters: ['default']
    },
    resolve: {
        alias: {
            "@": resolve(__dirname, "src"),
            "@server": resolve(__dirname, "../server/src"),
            "@shared": resolve(__dirname, "../shared"),
        },
    },
    server: {
        port: parseInt(CLIENTPORT ?? ""),
        strictPort: true,
        proxy: {
            "/api": {
                target: `http://localhost:${SERVERPORT}`,
                changeOrigin: true,
                // rewrite: (path) => path.replace(/^\/api/, ""),
                secure: false,
            },
        },
    },
});
