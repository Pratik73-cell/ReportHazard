// server.js
const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = "reports.json";

// Load existing reports or start empty
let reports = [];
if (fs.existsSync(DATA_FILE)) {
  reports = JSON.parse(fs.readFileSync(DATA_FILE));
}

// GET all reports
app.get("/api/reports", (req, res) => {
  res.json(reports);
});

// POST new report
app.post("/api/reports", (req, res) => {
  const report = req.body;
  report.id = Date.now(); // unique ID
  reports.push(report);

  // Save to file
  fs.writeFileSync(DATA_FILE, JSON.stringify(reports, null, 2));

  res.status(201).json({ message: "Report saved!", report });
});

const PORT = 4000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// Handle hazard report with file upload
router.post("/api/reports", upload.array("media"), (req, res) => {
  const report = {
    id: Date.now(),
    hazardType: req.body.hazardType,
    title: req.body.title,
    description: req.body.description,
    location: req.body.location,
    lat: req.body.lat,
    lng: req.body.lng,
    severity: req.body.severity,
    contact: req.body.contact,
    notes: req.body.notes,
    files: req.files.map(f => f.filename) // store filenames
  };

  // Save to DB or local file (example below saves JSON file)
  fs.appendFileSync("reports.json", JSON.stringify(report) + "\n");

  res.json({ message: "Report received", report });
});

module.exports = router;

