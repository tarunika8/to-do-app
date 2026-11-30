
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import taskRoutes from "./routes/task.routes.js";

const app = express();

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());

// Serve frontend files from public folder
app.use(express.static(path.join(__dirname, "../public")));

// Task API routes
app.use("/api/tasks", taskRoutes);

export default app;
