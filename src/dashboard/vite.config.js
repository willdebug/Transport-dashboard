import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Any request starting with /tfl will be proxied
      "/tfl": {
        target: "https://now.tfl.gov.uk", // The site you're trying to fetch from
        changeOrigin: true, // Spoofs the origin header
        secure: false, // Allows self-signed certs if needed
        rewrite: (path) => path.replace(/^\/tfl/, ""), // Removes '/tfl' prefix
      },
    },
  },
});
