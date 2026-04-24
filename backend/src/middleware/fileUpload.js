import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith("image")) {
    return cb(new Error("Only image files allowed"), false);
  }
  cb(null, true);
};

export const upload = multer({ storage, fileFilter });
