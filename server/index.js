const os = require("os");
const express = require("express");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const morgan = require("morgan");

const app = express();

// ===== CONFIG =====

const PORT = 3000;
const STORAGE = "C:/cloud";

const DRIVE = STORAGE.split("/")[0];

if (!fs.existsSync(DRIVE)) {
  console.error(`Drive ${DRIVE} does not exist`);
  process.exit(1);
}

if (!fs.existsSync(STORAGE)) {
  fs.mkdirSync(STORAGE, { recursive: true });
}
const JWT_SECRET = "super_secret_key_change_this";

const USER = {
  id: 1,
  username: "admin",
  password: "123456",
};

// crear carpeta si no existe
if (!fs.existsSync(STORAGE)) {
  fs.mkdirSync(STORAGE, { recursive: true });
}

// ===== MIDDLEWARE =====

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ===== AUTH MIDDLEWARE =====

function auth(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header) {
      return res.status(401).json({ error: "No token" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// ===== LOGIN =====

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === USER.username && password === USER.password) {
    const token = jwt.sign(
      {
        id: USER.id,
        username: USER.username,
      },
      JWT_SECRET,
      { expiresIn: "30d" },
    );

    return res.json({ token });
  }

  return res.status(401).json({ error: "Invalid credentials" });
});

// ===== MULTER =====

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, STORAGE);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage });

// ===== LIST FILES =====

app.get("/files", auth, (req, res) => {
  try {
    const names = fs.readdirSync(STORAGE);

    const files = names
      .map((name) => {
        const fullPath = path.join(STORAGE, name);
        const stat = fs.statSync(fullPath);

        return {
          name,
          size: stat.size,
          modified: stat.mtime,
          modifiedMs: stat.mtimeMs,
        };
      })
      .sort((a, b) => b.modifiedMs - a.modifiedMs);

    res.json(files);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== DOWNLOAD =====

app.get("/files/:name", auth, (req, res) => {
  const filePath = path.join(STORAGE, req.params.name);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Not found" });
  }

  res.download(filePath);
});

// ===== STREAM =====

app.get("/stream/:name", auth, (req, res) => {
  const filePath = path.join(STORAGE, req.params.name);

  if (!fs.existsSync(filePath)) {
    return res.sendStatus(404);
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (!range) {
    res.writeHead(200, {
      "Content-Length": fileSize,
      "Content-Type": "application/octet-stream",
    });

    fs.createReadStream(filePath).pipe(res);
    return;
  }

  const parts = range.replace(/bytes=/, "").split("-");
  const start = parseInt(parts[0], 10);
  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

  const chunkSize = end - start + 1;

  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    "Accept-Ranges": "bytes",
    "Content-Length": chunkSize,
    "Content-Type": "application/octet-stream",
  });

  fs.createReadStream(filePath, { start, end }).pipe(res);
});

// ===== UPLOAD =====

app.post("/upload", auth, upload.single("file"), (req, res) => {
  res.json({
    message: "Uploaded",
    file: req.file.filename,
    size: req.file.size,
  });
});

// ===== DELETE =====

app.delete("/files/:name", auth, (req, res) => {
  const filePath = path.join(STORAGE, req.params.name);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Not found" });
  }

  fs.unlinkSync(filePath);

  res.json({ message: "Deleted" });
});

// ===== START SERVER =====

// ===== START SERVER =====

app.listen(PORT, () => {
  console.log("Cloud server running");
  console.log(`http://localhost:${PORT}`);

  // Obtener IPs de red (Wi-Fi / LAN)
  const interfaces = os.networkInterfaces();
  const ips = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }

  if (ips.length > 0) {
    console.log("IPs WiFi:", ips.join(", "));
  } else {
    console.log("No se detectaron IPs locales");
  }
});
