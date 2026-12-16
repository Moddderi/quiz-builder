import type { Request, Response } from "express";
import { quizService } from "../services/quiz.service";
import { createQuizSchema } from "../validation/quiz.schema";

export async function createQuiz(req: Request, res: Response) {
  const parsed = createQuizSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.flatten(),
    });
  }

  const quiz = await quizService.create(parsed.data);
  return res.status(201).json(quiz);
}

export async function listQuizzes(_req: Request, res: Response) {
  const quizzes = await quizService.list();
  return res.json(quizzes);
}

export async function getQuiz(req: Request, res: Response) {
  const quiz = await quizService.getById(req.params.id);

  if (!quiz) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  return res.json(quiz);
}

export async function deleteQuiz(req: Request, res: Response) {
  const deleted = await quizService.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  return res.status(204).send();
}
