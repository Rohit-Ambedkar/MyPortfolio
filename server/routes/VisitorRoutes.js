import { Router } from "express";
import Visitor from "../models/Visitor.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

// Track website visit
router.post("/track", async (req, res) => {
  try {
    const { sessionId, page, referrer } = req.body;

    if (!sessionId || !page) {
      return res.status(400).json({
        message: "Session ID and page are required.",
      });
    }

    if (
      typeof sessionId !== "string" ||
      sessionId.length > 100 ||
      typeof page !== "string" ||
      page.length > 300
    ) {
      return res.status(400).json({
        message: "Invalid visitor information.",
      });
    }

    const userAgent = req.headers["user-agent"] || "";

    let device = "Desktop";

    if (/tablet|ipad/i.test(userAgent)) {
      device = "Tablet";
    } else if (/mobile|android|iphone|ipod/i.test(userAgent)) {
      device = "Mobile";
    }

    let browser = "Unknown";

    if (/edg/i.test(userAgent)) browser = "Edge";
    else if (/opr|opera/i.test(userAgent)) browser = "Opera";
    else if (/chrome/i.test(userAgent)) browser = "Chrome";
    else if (/firefox/i.test(userAgent)) browser = "Firefox";
    else if (/safari/i.test(userAgent)) browser = "Safari";

    let operatingSystem = "Unknown";

    if (/windows/i.test(userAgent)) operatingSystem = "Windows";
    else if (/android/i.test(userAgent)) operatingSystem = "Android";
    else if (/iphone|ipad|ios/i.test(userAgent)) operatingSystem = "iOS";
    else if (/mac os|macintosh/i.test(userAgent)) operatingSystem = "macOS";
    else if (/linux/i.test(userAgent)) operatingSystem = "Linux";

    const safeReferrer =
      typeof referrer === "string" ? referrer.slice(0, 500) : "Direct";

    await Visitor.create({
      sessionId,
      page,
      device,
      browser,
      operatingSystem,
      referrer: safeReferrer || "Direct",
    });

    return res.status(201).json({
      message: "Visitor tracked successfully.",
    });
  } catch (error) {
    console.error("Visitor tracking error:", error.message);

    return res.status(500).json({
      message: "Unable to track visitor.",
    });
  }
});

// Admin-only visitor analytics
router.get("/analytics", authMiddleware, async (_req, res) => {
  try {
    const now = new Date();

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(now);
    monthStart.setDate(monthStart.getDate() - 29);
    monthStart.setHours(0, 0, 0, 0);

    const [
      totalVisitors,
      todayVisitors,
      weeklyVisitors,
      monthlyVisitors,
      deviceStats,
      recentVisitors,
      dailyStats,
    ] = await Promise.all([
      Visitor.countDocuments(),

      Visitor.countDocuments({
        visitedAt: { $gte: todayStart },
      }),

      Visitor.countDocuments({
        visitedAt: { $gte: weekStart },
      }),

      Visitor.countDocuments({
        visitedAt: { $gte: monthStart },
      }),

      Visitor.aggregate([
        {
          $group: {
            _id: "$device",
            count: { $sum: 1 },
          },
        },
      ]),

      Visitor.find()
        .sort({ visitedAt: -1 })
        .limit(20)
        .select("page device browser operatingSystem referrer visitedAt")
        .lean(),

      // Last 7 days visitor statistics
      Visitor.aggregate([
        {
          $match: {
            visitedAt: {
              $gte: weekStart,
              $lte: now,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$visitedAt",
                timezone: "Asia/Kolkata",
              },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]),
    ]);

    return res.json({
      totalVisitors,
      todayVisitors,
      weeklyVisitors,
      monthlyVisitors,
      deviceStats,
      recentVisitors,
      dailyStats,
    });
  } catch (error) {
    console.error("Visitor analytics error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch visitor analytics.",
    });
  }
});

// Get All Visitor History for CSV Export
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const visitors = await Visitor.find({})
      .sort({ visitedAt: -1 })
      .select(
        "sessionId page device browser operatingSystem referrer visitedAt"
      );

    res.status(200).json({
      success: true,
      total: visitors.length,
      visitors,
    });
  } catch (error) {
    console.error("Export visitor history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch visitor history",
    });
  }
});

// Delete All Visitor History
router.delete("/history", authMiddleware, async (req, res) => {
  try {
    await Visitor.deleteMany({});

    res.status(200).json({
      success: true,
      message: "Visitor history deleted successfully",
    });
  } catch (error) {
    console.error("Delete visitor history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete visitor history",
    });
  }
});

export default router;