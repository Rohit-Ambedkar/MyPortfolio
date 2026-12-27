import { Router } from "express";
import mongoose from "mongoose";
import Education from "../models/Education.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

const getEducationFields = (body) => ({
  degree: body.degree?.trim(),
  institution: body.institution?.trim(),
  university: body.university?.trim() || "",
  field: body.field?.trim() || "",
  startYear: body.startYear || "",
  endYear: body.endYear || "",
  status: body.status || "Completed",
  description: body.description?.trim() || "",
});

// Get all education - Public
router.get("/", async (req, res) => {
  try {
    const education = await Education.find().sort({ createdAt: -1 });
    return res.json(education);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load education.",
    });
  }
});

// Add education - Admin only
router.post("/", authMiddleware, async (req, res) => {
  try {
    const fields = getEducationFields(req.body);

    if (!fields.degree || !fields.institution) {
      return res.status(400).json({
        message: "Degree and institution are required.",
      });
    }

    const education = await Education.create(fields);

    return res.status(201).json({
      message: "Education added successfully.",
      education,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to add education.",
    });
  }
});

// Update education - Admin only
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid education ID.",
      });
    }

    const fields = getEducationFields(req.body);

    if (!fields.degree || !fields.institution) {
      return res.status(400).json({
        message: "Degree and institution are required.",
      });
    }

    const education = await Education.findByIdAndUpdate(
      req.params.id,
      fields,
      { new: true, runValidators: true }
    );

    if (!education) {
      return res.status(404).json({
        message: "Education record not found.",
      });
    }

    return res.json({
      message: "Education updated successfully.",
      education,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Unable to update education.",
    });
  }
});

// Delete education - Admin only
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid education ID.",
      });
    }

    const education = await Education.findByIdAndDelete(req.params.id);

    if (!education) {
      return res.status(404).json({
        message: "Education record not found.",
      });
    }

    return res.json({
      message: "Education deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to delete education.",
    });
  }
});

export default router;