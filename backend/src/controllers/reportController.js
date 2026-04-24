import sharp from "sharp";
import cloudinary from "../utils/cloudinary.js";
import { computePollutionScore, estimateBrightness, classifyPollution } from "../utils/brightness.js";
import Report from "../models/Report.js";

export const createReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image required" });
    }

    const { lat, lng, timestamp, notes, tags } = req.body;

    //Process image
    const { data: pixelData } = await sharp(req.file.buffer)
      .resize(800)
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Base brightness
    const brightnessScore = estimateBrightness(pixelData);

    // Safe tag parsing
    const tagList = tags ? tags.split(",") : [];

    // Hybrid scoring
    const pollutionScore = computePollutionScore({
      brightness: brightnessScore,
      tags: tagList,
      pixels: pixelData,
    });

    // fallback safety
    const finalScore = pollutionScore || brightnessScore;
    console.log({
      brightnessScore,
      pollutionScore,
      finalScore,
    });

    // classification (ONLY ONCE)
    const classification = classifyPollution(finalScore);

    // Upload
    const stream = cloudinary.v2.uploader.upload_stream(
      { folder: "light_pollution_reports" },
      async (error, result) => {
        if (error) {
          return res.status(500).json({
            message: "Cloud upload failed",
            error,
          });
        }

        const report = await Report.create({
          user: req.user._id,
          location: { type: "Point", coordinates: [lng, lat] },
          timestamp: timestamp || Date.now(),
          photoUrl: result.secure_url,

          // DATA LAYERS
          brightnessScore,
          pollutionScore: finalScore,

          brightnessMethod: "histogram",

          // INTELLIGENCE
          pollutionLevel: classification.level,
          pollutionLabel: classification.label,
          impact: classification.impact,

          tags: tagList,
          notes,
        });

        return res.status(201).json({
          message: "Report created",
          report,
        });
      }
    );

    stream.end(req.file.buffer);
  } catch (err) {
    res.status(500).json({
      message: "Failed to create report",
      error: err.message,
    });
  }
};

export const getAllReports = async (req, res) => {
  const reports = await Report.find();
  res.json(reports);
};

export const getUserReports = async (req, res) => {
  const reports = await Report.find({ user: req.user._id });
  res.json(reports);
};

export const validateReport = async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only!" });

  const { id } = req.params;
  const report = await Report.findById(id);
  if (!report) return res.status(404).json({ message: "Report not found" });

  report.validated = true;
  await report.save();
  res.json({ message: "Report validated", report });
};
