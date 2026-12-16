import type { QuestionType } from "@/lib/questions";
import type { CreateQuizInput } from "@/lib/quizSchema";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = (await response.json().catch(() => null)) as { message?: unknown } | null;

  if (!response.ok) {
    const message = typeof body?.message === "string" ? body.message : "Request failed";
    throw new ApiError(message, response.status);
  }

  return body as T;
}

export type QuizListItem = {
  id: string;
  title: string;
  questionCount: number;
  createdAt: string;
};

export type QuizOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type QuizQuestion = {
  id: string;
  type: QuestionType;
  text: string;
  position: number;
  correctAnswer: string | null;
  options: QuizOption[];
};

export type QuizDetail = {
  id: string;
  title: string;
  createdAt: string;
  questions: QuizQuestion[];
};

export const quizApi = {
  list: () => request<QuizListItem[]>("/quizzes"),

  get: (id: string) => request<QuizDetail>(`/quizzes/${encodeURIComponent(id)}`),

  create: (input: CreateQuizInput) =>
    request<QuizDetail>("/quizzes", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  remove: (id: string) =>
    request<void>(`/quizzes/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
