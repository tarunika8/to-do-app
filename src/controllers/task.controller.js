
import Task from "../models/task.model.js";

export const createTask = async (req, res) => {
    try {
        const { title, description } = req.body;

        const newTask = new Task({
            title,
            description
        });

        const savedTask = await newTask.save();

        res.status(201).json({
            message: "Task created successfully!",
            task: savedTask
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating task",
            error: error.message
        });
    }
};
