import { Router } from "express";
import mongoose from "mongoose";
import Skill from "../models/Skill.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

// Get all skills - Public
router.get("/", async (req, res) => {
  try {
    const skills = await Skill.find().sort({ createdAt: -1 });
    return res.json(skills);
  } catch (error) {
    return res.status(500).json({ message: "Unable to load skills." });
  }
});

// Add skill - Admin only
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, category, level, icon } = req.body;

    if (!title?.trim() || !category?.trim()) {
      return res.status(400).json({
        message: "Skill title and category are required.",
      });
    }

    const skill = await Skill.create({
      title: title.trim(),
      category: category.trim(),
      level: level || "Intermediate",
      icon: icon || "💻",
    });

    return res.status(201).json({
      message: "Skill added successfully.",
      skill,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to add skill." });
  }
});

// Update skill - Admin only
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid skill ID." });
    }

    const { title, category, level, icon } = req.body;

    if (!title?.trim() || !category?.trim()) {
      return res.status(400).json({
        message: "Skill title and category are required.",
      });
    }

    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        category: category.trim(),
        level: level || "Intermediate",
        icon: icon || "💻",
      },
      { new: true, runValidators: true }
    );

    if (!skill) {
      return res.status(404).json({ message: "Skill not found." });
    }

    return res.json({
      message: "Skill updated successfully.",
      skill,
    });
  } catch (error) {
    return res.status(400).json({ message: "Unable to update skill." });
  }
});

// Delete skill - Admin only
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid skill ID." });
    }

    const skill = await Skill.findByIdAndDelete(req.params.id);

    if (!skill) {
      return res.status(404).json({ message: "Skill not found." });
    }

    return res.json({ message: "Skill deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete skill." });
  }
});

export default router;