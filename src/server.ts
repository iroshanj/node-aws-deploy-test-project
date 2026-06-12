import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares (basic production safe setup)
app.use(cors({
    origin: "*"
}));

app.use(express.json());
app.use(helmet());
app.use(morgan("dev"));

// Health check route (IMPORTANT for deploy testing)
app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "🚀 Server is running on EC2"
    });
});

// Simple test API
app.get("/api/hello", (req: Request, res: Response) => {
    res.json({
        message: "Hello from Node.js backend 👋"
    });
});

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});