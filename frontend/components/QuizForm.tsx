import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import { createEmptyQuestion, toCreateQuizInput, type QuestionDraft } from "@/lib/questions";
import { createQuizSchema, mapZodErrors, type QuizFormErrors } from "@/lib/quizSchema";
import { getErrorMessage, quizApi } from "@/services/api";
import { QuestionEditor } from "./QuestionEditor";

export function QuizForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([createEmptyQuestion()]);
  const [fieldErrors, setFieldErrors] = useState<QuizFormErrors | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function clearErrors() {
    setFieldErrors(null);
    setServerError(null);
  }

  function updateQuestion(index: number, next: QuestionDraft) {
    clearErrors();
    setQuestions((current) => current.map((question, i) => (i === index ? next : question)));
  }

  function addQuestion() {
    clearErrors();
    setQuestions((current) => [...current, createEmptyQuestion()]);
  }

  function removeQuestion(index: number) {
    clearErrors();
    setQuestions((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const payload = toCreateQuizInput(title, questions);
    const parsed = createQuizSchema.safeParse(payload);

    if (!parsed.success) {
      setFieldErrors(mapZodErrors(parsed.error, questions.length));
      return;
    }

    setFieldErrors(null);
    setSaving(true);

    try {
      const quiz = await quizApi.create(parsed.data);
      await router.push(`/quizzes/${quiz.id}`);
    } catch (error) {
      setServerError(
        getErrorMessage(error, "Could not save the quiz. Check that the API is running."),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      {serverError ? (
        <p className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          {serverError}
        </p>
      ) : null}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">Title</span>
        <input
          id="quiz-title"
          className="field"
          value={title}
          maxLength={120}
          placeholder="JavaScript basics"
          aria-invalid={Boolean(fieldErrors?.title)}
          onChange={(event) => {
            clearErrors();
            setTitle(event.target.value);
          }}
        />
        {fieldErrors?.title ? <span className="error-text block">{fieldErrors.title}</span> : null}
      </label>

      <div className="space-y-4">
        {questions.map((question, index) => (
          <QuestionEditor
            key={index}
            index={index}
            question={question}
            errors={fieldErrors?.items[index]}
            canRemove={questions.length > 1}
            onChange={(next) => updateQuestion(index, next)}
            onRemove={() => removeQuestion(index)}
          />
        ))}
      </div>

      {fieldErrors?.questions ? <p className="error-text">{fieldErrors.questions}</p> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          className="btn-secondary"
          onClick={addQuestion}
          disabled={questions.length >= 20}
        >
          Add question
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Create quiz"}
        </button>
      </div>
    </form>
  );
}
