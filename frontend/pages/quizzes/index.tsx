import { formatDate, questionCountLabel } from "@/lib/format";
import { getErrorMessage, quizApi, type QuizListItem } from "@/services/api";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    quizApi
      .list()
      .then((data) => {
        if (!cancelled) {
          setQuizzes(data);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function deleteQuiz(id: string) {
    setDeletingId(id);
    setError(null);

    try {
      await quizApi.remove(id);
      setQuizzes((current) => current.filter((quiz) => quiz.id !== id));
      setPendingDeleteId(null);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete the quiz."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <Head>
        <title>Quizzes · Quiz Builder</title>
      </Head>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl tracking-tight text-ink">Quizzes</h1>
          <p className="mt-2 text-muted">Title and question count for every saved quiz.</p>
        </div>
        <Link href="/create" className="btn-primary">
          New quiz
        </Link>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {status === "loading" ? <p className="animate-pulse text-muted">Loading quizzes...</p> : null}

      {status === "error" ? (
        <p className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          Could not load quizzes. Start the API and refresh this page.
        </p>
      ) : null}

      {status === "ready" && quizzes.length === 0 ? (
        <div className="rise-in rounded-2xl border border-dashed border-line bg-white px-4 py-10 text-center">
          <p className="text-ink">No quizzes yet.</p>
          <Link href="/create" className="btn-primary mt-4">
            Create the first one
          </Link>
        </div>
      ) : null}

      {status === "ready" && quizzes.length > 0 ? (
        <ul className="space-y-3">
          {quizzes.map((quiz, index) => {
            const confirming = pendingDeleteId === quiz.id;
            const deleting = deletingId === quiz.id;

            return (
              <li
                key={quiz.id}
                className="lift rise-in flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card sm:flex-row sm:items-stretch"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <Link
                  href={`/quizzes/${quiz.id}`}
                  className="min-w-0 flex-1 px-4 py-4 hover:bg-paper/80"
                >
                  <h2 className="font-serif text-2xl break-words text-ink">{quiz.title}</h2>
                  <p className="mt-1 text-sm text-muted">
                    {questionCountLabel(quiz.questionCount)} · {formatDate(quiz.createdAt)}
                  </p>
                </Link>
                <div className="flex items-center gap-2 border-t border-line px-3 py-3 sm:border-t-0 sm:border-l">
                  {confirming ? (
                    <>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => deleteQuiz(quiz.id)}
                        disabled={deleting}
                      >
                        {deleting ? "Deleting..." : "Delete"}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setPendingDeleteId(null)}
                        disabled={deleting}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-secondary"
                      aria-label={`Delete ${quiz.title}`}
                      onClick={() => setPendingDeleteId(quiz.id)}
                    >
                      <TrashIcon />
                      <span className="sr-only">Delete</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h16M9 7V5h6v2m-7 0 1 12h6l1-12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
