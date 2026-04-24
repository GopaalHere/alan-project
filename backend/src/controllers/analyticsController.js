import Report from "../models/Report.js";

export const getUserBrightnessTrends = async (req, res) => {
  try {
    const trends = await Report.aggregate([
      {
        $match: { user: req.user._id }, // filter
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
          },
          avgBrightness: { $avg: "$brightnessScore" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(trends);
  } catch {
    res.status(500).json({ message: "Failed to fetch user trends" });
  }
};

export const getGlobalBrightnessTrends = async (req, res) => {
  try {
    const trends = await Report.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
          },
          avgBrightness: { $avg: "$brightnessScore" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(trends);
  } catch {
    res.status(500).json({ message: "Failed to fetch global trends" });
  }
};