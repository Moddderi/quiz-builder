import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler";
import { createQuiz, deleteQuiz, getQuiz, listQuizzes } from "../controllers/quiz.controller";

export const quizRouter = Router();

quizRouter.post("/", asyncHandler(createQuiz));
quizRouter.get("/", asyncHandler(listQuizzes));
quizRouter.get("/:id", asyncHandler(getQuiz));
quizRouter.delete("/:id", asyncHandler(deleteQuiz));
