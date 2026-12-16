import { z } from "zod";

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
