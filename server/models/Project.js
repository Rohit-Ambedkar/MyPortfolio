import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  technologies: [{ type: String }],
  status: { type: String, default: "In development" },
  accent: { type: String, default: "blue" },
  link: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("Project", projectSchema);
