import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration for the MediCare React (JavaScript) frontend
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
