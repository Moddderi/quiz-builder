import { questionTypeLabel } from "@/lib/questions";
import type { QuizQuestion } from "@/services/api";

export function QuestionView({ question, index }: { question: QuizQuestion; index: number }) {
  return (
    <article
      className="rise-in rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-full bg-blue-soft text-sm font-semibold text-blue-dark">
          {index + 1}
        </span>
        <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-muted">
          {questionTypeLabel(question.type)}
        </span>
      </div>
      <h2 className="text-lg leading-snug text-ink">{question.text}</h2>
      <div className="mt-4">
        {question.type === "BOOLEAN" ? <BooleanView answer={question.correctAnswer} /> : null}
        {question.type === "INPUT" ? <InputView answer={question.correctAnswer} /> : null}
        {question.type === "CHECKBOX" ? <CheckboxView question={question} /> : null}
      </div>
    </article>
  );
}

function BooleanView({ answer }: { answer: string | null }) {
  const choices = [
    { value: "true", label: "True" },
    { value: "false", label: "False" },
  ];

  return (
    <ul className="flex flex-wrap gap-2">
      {choices.map((choice) => {
        const correct = answer === choice.value;

        return (
          <li
            key={choice.value}
            className={`rounded-full px-3 py-1 text-sm ${
              correct ? "bg-blue font-semibold text-white" : "border border-line text-muted"
            }`}
          >
            {choice.label}
            {correct ? " · correct" : ""}
          </li>
        );
      })}
    </ul>
  );
}

function InputView({ answer }: { answer: string | null }) {
  return (
    <p className="text-sm text-muted">
      Expected answer: <span className="font-semibold text-ink">{answer}</span>
    </p>
  );
}

function CheckboxView({ question }: { question: QuizQuestion }) {
  return (
    <ul className="space-y-2">
      {question.options.map((option) => (
        <li
          key={option.id}
          className={`rounded-xl px-3 py-2 text-sm ${
            option.isCorrect ? "bg-blue-soft text-blue-dark" : "bg-paper text-ink"
          }`}
        >
          <span className="mr-2 font-semibold">{option.isCorrect ? "Correct" : "Option"}</span>
          {option.text}
        </li>
      ))}
    </ul>
  );
}
