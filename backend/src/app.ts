import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { quizRouter } from "./routes/quizzes";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    }),
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/quizzes", quizRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  });

  return app;
}
