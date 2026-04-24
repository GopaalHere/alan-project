import express from "express";
import { createReport, getAllReports, getUserReports, validateReport } from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/fileUpload.js";

const router = express.Router();

router.post("/", protect, upload.single("image"), createReport);  
router.get("/public", getAllReports);
router.get("/", protect, getUserReports);
router.put("/:id/validate", protect, validateReport);

export default router;
