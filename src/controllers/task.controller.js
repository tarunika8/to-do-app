
import Task from "../models/task.model.js";

// Get all tasks
export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// Create a task
export const createTask = async (req, res) => {
    try {
        const { title, description, date } = req.body;

        if (!title || !date) {
            return res.status(400).json({
                message: "Title and date are required"
            });
        }

        // Validate YYYY-MM-DD format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Invalid date format"
            });
        }

        const newTask = new Task({
            title,
            description: description || "",
            date
        });

        const savedTask = await newTask.save();

        res.status(201).json({
            message: "Task created successfully!",
            task: savedTask
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// Update a task
export const updateTask = async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { completed: req.body.completed },
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(updatedTask);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// Delete a task
export const deleteTask = async (req, res) => {
    try {
        const deletedTask = await Task.findByIdAndDelete(
            req.params.id
        );

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
