import type { CreateQuizInput } from "./quizSchema";

export type QuestionType = "BOOLEAN" | "INPUT" | "CHECKBOX";

export type OptionDraft = {
  text: string;
  isCorrect: boolean;
};

// The form keeps one shape for every question, so switching type is just a field change.
// toCreateQuizInput() drops the fields that do not belong to the selected type.
export type QuestionDraft = {
  type: QuestionType;
  text: string;
  correctAnswer: string;
  options: OptionDraft[];
};

export const QUESTION_TYPES: { value: QuestionType; label: string; hint: string }[] = [
  {
    value: "BOOLEAN",
    label: "True / False",
    hint: "One correct choice: true or false.",
  },
  {
    value: "INPUT",
    label: "Short answer",
    hint: "The expected answer is a short piece of text.",
  },
  {
    value: "CHECKBOX",
    label: "Multiple choice",
    hint: "Several options. More than one can be correct.",
  },
];

export function questionTypeLabel(type: QuestionType) {
  return QUESTION_TYPES.find((item) => item.value === type)?.label ?? type;
}

export function createEmptyQuestion(type: QuestionType = "BOOLEAN"): QuestionDraft {
  return {
    type,
    text: "",
    correctAnswer: type === "BOOLEAN" ? "true" : "",
    options: [
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
    ],
  };
}

export function toCreateQuizInput(title: string, questions: QuestionDraft[]): CreateQuizInput {
  return {
    title: title.trim(),
    questions: questions.map((question) => {
      if (question.type === "BOOLEAN") {
        return {
          type: "BOOLEAN",
          text: question.text.trim(),
          correctAnswer: question.correctAnswer === "false" ? "false" : "true",
        };
      }

      if (question.type === "INPUT") {
        return {
          type: "INPUT",
          text: question.text.trim(),
          correctAnswer: question.correctAnswer.trim(),
        };
      }

      return {
        type: "CHECKBOX",
        text: question.text.trim(),
        options: question.options.map((option) => ({
          text: option.text.trim(),
          isCorrect: option.isCorrect,
        })),
      };
    }),
  };
}
