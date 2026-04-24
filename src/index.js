import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { authRouter, userRouter, messageRouter } from "./modules/index.js";
import connectDB from "./DB/connection.js";

const app = express();
const port = 3000;

app.use(cors());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

connectDB();

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(express.json());

app.use("/api/user", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/message", messageRouter);

app.use((err, req, res, next) => {
  res.status(err.cause || 500).json({ message: err.message });
});
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
