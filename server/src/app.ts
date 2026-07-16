import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import apiRoutes from "./routes/api";
import { errorMiddleware } from "./middleware/error";
import { initDb } from "./services/db";

// Initialize database connection/seeding on boot
initDb();

const app = express();

// Security and utility middleware
app.use(helmet({
  contentSecurityPolicy: false // Disabled to support loading OpenStreetMap/Leaflet resources in iframe
}));

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());

// API Routes
app.use("/api", apiRoutes);

// Error Middlewares
app.use(errorMiddleware);

export default app;
