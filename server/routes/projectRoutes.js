import { Router } from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

// Get All Projects (Public)
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    return res.json(projects);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load projects.",
    });
  }
});

// Add New Project (Admin Only)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, category, description, technologies, status, accent, link } = req.body;

    if (!title?.trim() || !category?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Title, category and description are required.",
      });
    }

    const project = await Project.create({
      title,
      category,
      description,
      technologies: Array.isArray(technologies) ? technologies : [],
      status,
      accent,
      link,
    });

    return res.status(201).json({
      message: "Project added successfully.",
      project,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to add project.",
    });
  }
});

// Update Project (Admin Only)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    return res.json({
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Unable to update project.",
    });
  }
});

// Delete Project (Admin Only)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    return res.json({
      message: "Project deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to delete project.",
    });
  }
});

export default router;