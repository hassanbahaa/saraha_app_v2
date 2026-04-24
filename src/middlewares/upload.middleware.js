import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

export const upload = multer({ storage });

export const validateMagicNumbers = (allowedSignatures) => {
  return (req, res, next) => {
    if (!req.file) {
      return next();
    }

    const filePath = req.file.path;
    const buffer = Buffer.alloc(4);

    try {
      const fd = fs.openSync(filePath, "r");
      fs.readSync(fd, buffer, 0, 4, 0);
      fs.closeSync(fd);

      const hexSignature = buffer.toString("hex").toUpperCase();

      const isValid = allowedSignatures.some((sig) =>
        hexSignature.startsWith(sig),
      );

      if (!isValid) {
        fs.unlinkSync(filePath); // delete invalid file
        return res
          .status(400)
          .json({ message: "Invalid file format (magic number mismatch)" });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

export const IMAGE_SIGNATURES = ["FFD8FF", "89504E47", "47494638"];
