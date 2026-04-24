import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {getGlobalBrightnessTrends, getUserBrightnessTrends } from "../controllers/analyticsController.js";

const router = express.Router();
router.get("/user-trends", protect, getUserBrightnessTrends);   // 👤
router.get("/global-trends", getGlobalBrightnessTrends);
export default router;
