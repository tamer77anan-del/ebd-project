import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import chaletRoutes from "./routes/chaletRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import rentalRoutes from "./routes/rentalRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";

const app = express();

app.use(express.json());
app.use(cors());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/chalets", chaletRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/expenses", expenseRoutes);

await connectDB();
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
