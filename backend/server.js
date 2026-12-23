const express  = require("express");
const cors     = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");


const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth",       require("./routes/auth"));
app.use("/api/trips",      require("./routes/trips"));
app.use("/api/stops",      require("./routes/stops"));
app.use("/api/activities", require("./routes/activities"));
app.use("/api/budget",     require("./routes/budget"));
app.use("/api/checklist",  require("./routes/checklist"));
app.use("/api/notes",      require("./routes/notes"));
app.use("/api/share",      require("./routes/share"));
app.use("/api/ai",         require("./routes/ai"));
app.use("/api/admin",      require("./routes/admin"));

app.get("/", (req, res) => {
  res.json({ message: "🌍 Traveloop API is running." });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error." });
});

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Traveloop backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();