
import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import path from "node:path";

const app = express();

// STEP 1: DISK STORAGE
const storage = multer.diskStorage({

  destination: "storage/uploads",

  filename: (req, file, cb) => {
    const uniqueName =
      randomUUID() + path.extname(file.originalname);

    cb(null, uniqueName);
  }

});

// STEP 2: MULTER CONFIGURATION
const upload = multer({

  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and PDF files are allowed!"));
    }

  }

});

// METHOD 1: SINGLE FILE UPLOAD
app.post("/files", upload.single("file"), (req, res) => {

  if (!req.file) {
    return res.status(400).json({
      error: "No file uploaded"
    });
  }

  console.log(req.file);

  res.status(201).json({
    name: req.file.originalname,
    size: req.file.size,
    type: req.file.mimetype
  });

});

// METHOD 2: MULTIPLE FILE UPLOAD
app.post("/photos", upload.array("photos", 5), (req, res) => {

  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    return res.status(400).json({
      message: "No photos uploaded"
    });
  }

  res.status(201).json({
    message: "Photos uploaded successfully!",
    totalFiles: files.length,
    photos: files.map((file) => ({
      name: file.originalname,
      size: file.size,
      type: file.mimetype
    }))
  });

});

// METHOD 3: DIFFERENT FILE FIELDS
app.post(
  "/profile",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "documents", maxCount: 3 }
  ]),
  (req, res) => {

    const files = req.files as {
      [fieldname: string]: Express.Multer.File[]
    };

    res.status(201).json({
      message: "Profile files uploaded successfully!",
      avatar: files.avatar?.map(file => file.originalname) || [],
      documents: files.documents?.map(file => file.originalname) || []
    });

  }
);

// METHOD 4: TEXT FIELDS ONLY
app.post("/text-data", upload.none(), (req, res) => {

  res.status(200).json({
    message: "Text data received successfully!",
    username: req.body.username,
    email: req.body.email,
    phone: req.body.phone
  });

});

// START SERVER
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
