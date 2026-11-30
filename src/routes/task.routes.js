
import express from "express";

import {
    createTask,
    getTasks,
    updateTask,
    deleteTask
} from "../controllers/task.controller.js";

const router = express.Router();

// Get all tasks
router.get("/", getTasks);

// Create a task
router.post("/", createTask);

// Update task completion
router.patch("/:id", updateTask);

// Delete a task
router.delete("/:id", deleteTask);

export default router;
