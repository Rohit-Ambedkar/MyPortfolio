import { Router } from "express";
import Contact from "../models/Contact.js";
import authMiddleware from "../middleware/authMiddleware.js";
import nodemailer from "nodemailer";

const router = Router();

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

// Public Contact Form
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        message: "Please fill in all fields.",
      });
    }

    const saved = await Contact.create({
      name,
      email,
      message,
    });

    return res.status(201).json({
      message: "Thanks! Your message has been saved.",
      id: saved._id,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not save your message.",
    });
  }
});

// Get All Contact Messages (Admin Only)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const messages = await Contact.find().sort({
      createdAt: -1,
    });

    return res.json(messages);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load messages.",
    });
  }
});

// Reply to Contact Message (Admin Only)
router.post("/:id/reply", authMiddleware, async (req, res) => {
  try {
    const { reply } = req.body;

    if (!reply?.trim()) {
      return res.status(400).json({
        message: "Please write a reply.",
      });
    }

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        message: "Message not found.",
      });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      return res.status(500).json({
        message: "Email configuration is missing.",
      });
    }
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

await transporter.sendMail({
  from: `"Rohit Kumar Ambedkar" <${process.env.EMAIL_USER}>`,
  to: contact.email,
  subject: "Reply to your Portfolio message",
  text: `Hello ${contact.name},

Thank you for contacting me.

Your message:
${contact.message}

My reply:
${reply.trim()}

Regards,
Rohit Kumar Ambedkar`,
});

    contact.reply = reply.trim();
    contact.replyStatus = "replied";
    contact.repliedAt = new Date();

    await contact.save();

    return res.json({
      message: "Reply sent successfully!",
      contact,
    });
  } catch (error) {
    console.error("Reply email error:", error.message);

    return res.status(500).json({
      message: "Unable to send reply. Please try again.",
    });
  }
});

// Delete Contact Message (Admin Only)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Message not found.",
      });
    }

    return res.json({
      message: "Message deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid message ID.",
    });
  }
});

export default router;