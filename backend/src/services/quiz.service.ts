import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { CreateQuizInput } from "../validation/quiz.schema";

const quizInclude = {
  questions: {
    orderBy: { position: "asc" as const },
    include: {
      options: {
        orderBy: { position: "asc" as const },
      },
    },
  },
} satisfies Prisma.QuizInclude;

type QuizWithQuestions = Prisma.QuizGetPayload<{ include: typeof quizInclude }>;

function toQuizDetail(quiz: QuizWithQuestions) {
  return {
    id: quiz.id,
    title: quiz.title,
    createdAt: quiz.createdAt.toISOString(),
    questions: quiz.questions.map((question) => ({
      id: question.id,
      type: question.type,
      text: question.text,
      position: question.position,
      correctAnswer: question.correctAnswer,
      options: question.options.map((option) => ({
        id: option.id,
        text: option.text,
        isCorrect: option.isCorrect,
      })),
    })),
  };
}

export const quizService = {
  async create(input: CreateQuizInput) {
    const quiz = await prisma.quiz.create({
      data: {
        title: input.title,
        questions: {
          create: input.questions.map((question, index) => {
            if (question.type === "CHECKBOX") {
              return {
                type: question.type,
                text: question.text,
                position: index,
                options: {
                  create: question.options.map((option, optionIndex) => ({
                    text: option.text,
                    isCorrect: option.isCorrect,
                    position: optionIndex,
                  })),
                },
              };
            }

            return {
              type: question.type,
              text: question.text,
              position: index,
              correctAnswer: question.correctAnswer,
            };
          }),
        },
      },
      include: quizInclude,
    });

    return toQuizDetail(quiz);
  },

  async list() {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { questions: true } },
      },
    });

    return quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      questionCount: quiz._count.questions,
      createdAt: quiz.createdAt.toISOString(),
    }));
  },

  async getById(id: string) {
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: quizInclude,
    });

    return quiz ? toQuizDetail(quiz) : null;
  },

  async remove(id: string) {
    try {
      await prisma.quiz.delete({ where: { id } });
      return true;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        return false;
      }
      throw error;
    }
  },
};
