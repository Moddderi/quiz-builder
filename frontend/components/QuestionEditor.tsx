import type { QuestionFieldErrors } from "@/lib/quizSchema";
import {
  QUESTION_TYPES,
  type OptionDraft,
  type QuestionDraft,
  type QuestionType,
} from "@/lib/questions";

type QuestionEditorProps = {
  index: number;
  question: QuestionDraft;
  errors?: QuestionFieldErrors;
  canRemove: boolean;
  onChange: (question: QuestionDraft) => void;
  onRemove: () => void;
};

export function QuestionEditor({
  index,
  question,
  errors,
  canRemove,
  onChange,
  onRemove,
}: QuestionEditorProps) {
  const hint = QUESTION_TYPES.find((item) => item.value === question.type)?.hint;

  function changeType(type: QuestionType) {
    onChange({
      ...question,
      type,
      // Each type stores a different answer, so the previous answer is cleared.
      correctAnswer: type === "BOOLEAN" ? "true" : "",
    });
  }

  function updateOption(optionIndex: number, patch: Partial<OptionDraft>) {
    onChange({
      ...question,
      options: question.options.map((option, currentIndex) =>
        currentIndex === optionIndex ? { ...option, ...patch } : option,
      ),
    });
  }

  function addOption() {
    onChange({
      ...question,
      options: [...question.options, { text: "", isCorrect: false }],
    });
  }

  function removeOption(optionIndex: number) {
    onChange({
      ...question,
      options: question.options.filter((_, currentIndex) => currentIndex !== optionIndex),
    });
  }

  return (
    <section
      className="rise-in rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-blue-soft text-sm font-semibold text-blue-dark">
            {index + 1}
          </span>
          <h2 className="text-sm font-semibold text-ink">Question</h2>
        </div>
        <button
          type="button"
          className="text-sm font-medium text-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
          onClick={onRemove}
          disabled={!canRemove}
          title={canRemove ? "Remove question" : "A quiz needs at least one question"}
        >
          Remove
        </button>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink">Type</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {QUESTION_TYPES.map((type) => {
            const selected = question.type === type.value;

            return (
              <label
                key={type.value}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm font-semibold transition duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue/30 ${
                  selected
                    ? "border-blue bg-blue-soft text-blue-dark"
                    : "border-line bg-white text-ink"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  name={`question-${index}-type`}
                  value={type.value}
                  checked={selected}
                  onChange={() => changeType(type.value)}
                />
                {type.label}
              </label>
            );
          })}
        </div>
        {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
      </fieldset>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-medium text-ink">Question</span>
        <textarea
          className="field min-h-24 resize-y"
          value={question.text}
          maxLength={500}
          placeholder="Write the question"
          aria-invalid={Boolean(errors?.text)}
          onChange={(event) => onChange({ ...question, text: event.target.value })}
        />
        {errors?.text ? <span className="error-text block">{errors.text}</span> : null}
      </label>

      {question.type === "BOOLEAN" ? (
        <BooleanAnswer
          name={`question-${index}-answer`}
          value={question.correctAnswer}
          error={errors?.correctAnswer}
          onChange={(correctAnswer) => onChange({ ...question, correctAnswer })}
        />
      ) : null}

      {question.type === "INPUT" ? (
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Correct answer</span>
          <input
            className="field"
            value={question.correctAnswer}
            maxLength={300}
            placeholder="Expected answer"
            aria-invalid={Boolean(errors?.correctAnswer)}
            onChange={(event) => onChange({ ...question, correctAnswer: event.target.value })}
          />
          {errors?.correctAnswer ? (
            <span className="error-text block">{errors.correctAnswer}</span>
          ) : null}
        </label>
      ) : null}

      {question.type === "CHECKBOX" ? (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink">Options</p>
            <button
              type="button"
              className="text-sm font-semibold text-blue hover:text-blue-dark disabled:opacity-40"
              onClick={addOption}
              disabled={question.options.length >= 8}
              title={
                question.options.length >= 8
                  ? "A question can have at most 8 options"
                  : "Add option"
              }
            >
              Add option
            </button>
          </div>
          <p className="mb-3 text-sm text-muted">Tick every option that should count as correct.</p>
          <ul className="space-y-2">
            {question.options.map((option, optionIndex) => (
              <li key={optionIndex} className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <label className="inline-flex h-10 shrink-0 items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    className="size-4 accent-blue"
                    checked={option.isCorrect}
                    onChange={(event) =>
                      updateOption(optionIndex, { isCorrect: event.target.checked })
                    }
                  />
                  Correct
                </label>
                <div className="min-w-0 flex-1">
                  <input
                    className="field"
                    value={option.text}
                    maxLength={200}
                    placeholder={`Option ${optionIndex + 1}`}
                    aria-invalid={Boolean(errors?.optionTexts[optionIndex])}
                    onChange={(event) => updateOption(optionIndex, { text: event.target.value })}
                  />
                  {errors?.optionTexts[optionIndex] ? (
                    <span className="error-text block">{errors.optionTexts[optionIndex]}</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="h-10 text-left text-sm font-medium text-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40 sm:text-center"
                  onClick={() => removeOption(optionIndex)}
                  disabled={question.options.length <= 2}
                  title={
                    question.options.length <= 2
                      ? "A multiple choice question needs at least two options"
                      : "Remove option"
                  }
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {errors?.options ? <p className="error-text">{errors.options}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

function BooleanAnswer({
  name,
  value,
  error,
  onChange,
}: {
  name: string;
  value: string;
  error?: string;
  onChange: (value: "true" | "false") => void;
}) {
  const choices = [
    { value: "true" as const, label: "True" },
    { value: "false" as const, label: "False" },
  ];

  return (
    <fieldset className="mt-4">
      <legend className="mb-2 text-sm font-medium text-ink">Correct answer</legend>
      <div className="flex flex-wrap gap-4">
        {choices.map((choice) => (
          <label key={choice.value} className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="radio"
              className="size-4 accent-blue"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
            />
            {choice.label}
          </label>
        ))}
      </div>
      {error ? <p className="error-text">{error}</p> : null}
    </fieldset>
  );
}
