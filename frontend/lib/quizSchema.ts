import { z } from "zod";

// Same rules as backend/src/validation/quiz.schema.ts.
// The form uses them for instant feedback. The API checks the body again before saving.

const questionText = z.string().trim().min(1, "Question text is required").max(500);

const booleanQuestionSchema = z.object({
  type: z.literal("BOOLEAN"),
  text: questionText,
  correctAnswer: z.enum(["true", "false"], {
    message: "Choose true or false",
  }),
});

const inputQuestionSchema = z.object({
  type: z.literal("INPUT"),
  text: questionText,
  correctAnswer: z.string().trim().min(1, "Correct answer is required").max(300),
});

const checkboxQuestionSchema = z.object({
  type: z.literal("CHECKBOX"),
  text: questionText,
  options: z
    .array(
      z.object({
        text: z.string().trim().min(1, "Option text is required").max(200),
        isCorrect: z.boolean(),
      }),
    )
    .min(2, "Add at least two options")
    .max(8, "A question can have at most 8 options")
    .refine((options) => options.some((option) => option.isCorrect), {
      message: "Mark at least one correct option",
    }),
});

export const createQuizSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  questions: z
    .array(
      z.discriminatedUnion("type", [
        booleanQuestionSchema,
        inputQuestionSchema,
        checkboxQuestionSchema,
      ]),
    )
    .min(1, "Add at least one question")
    .max(20, "A quiz can have at most 20 questions"),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;

export type QuestionFieldErrors = {
  text?: string;
  correctAnswer?: string;
  options?: string;
  optionTexts: Array<string | undefined>;
};

export type QuizFormErrors = {
  title?: string;
  questions?: string;
  items: QuestionFieldErrors[];
};

// Zod reports a path like ["questions", 0, "text"]. Turn that into fields the form can render.
export function mapZodErrors(error: z.ZodError, questionCount: number): QuizFormErrors {
  const result: QuizFormErrors = {
    items: Array.from({ length: questionCount }, () => ({ optionTexts: [] })),
  };

  for (const issue of error.issues) {
    const path = issue.path;

    if (path[0] === "title") {
      result.title ??= issue.message;
      continue;
    }

    if (path[0] === "questions" && path.length === 1) {
      result.questions ??= issue.message;
      continue;
    }

    if (path[0] !== "questions" || typeof path[1] !== "number") {
      continue;
    }

    const item = result.items[path[1]];
    if (!item) {
      continue;
    }

    if (path[2] === "text") {
      item.text ??= issue.message;
    } else if (path[2] === "correctAnswer") {
      item.correctAnswer ??= issue.message;
    } else if (path[2] === "options" && path.length === 3) {
      item.options ??= issue.message;
    } else if (path[2] === "options" && typeof path[3] === "number" && path[4] === "text") {
      item.optionTexts[path[3]] ??= issue.message;
    }
  }

  return result;
}
