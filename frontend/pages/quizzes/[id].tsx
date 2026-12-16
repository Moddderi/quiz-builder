import { QuestionView } from "@/components/QuestionView";
import { formatDate, questionCountLabel } from "@/lib/format";
import { ApiError, quizApi, type QuizDetail } from "@/services/api";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

type Status = "loading" | "ready" | "missing" | "error";

export default function QuizDetailPage() {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : null;
  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;
    setStatus("loading");

    quizApi
      .get(id)
      .then((data) => {
        if (!cancelled) {
          setQuiz(data);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setStatus(error instanceof ApiError && error.status === 404 ? "missing" : "error");
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <>
      <Head>
        <title>{quiz ? `${quiz.title} · Quiz Builder` : "Quiz · Quiz Builder"}</title>
      </Head>
      <Link href="/quizzes" className="text-sm font-semibold text-blue hover:text-blue-dark">
        ← All quizzes
      </Link>

      {status === "loading" ? (
        <p className="mt-6 animate-pulse text-muted">Loading quiz...</p>
      ) : null}

      {status === "missing" ? (
        <div className="mt-6">
          <h1 className="font-serif text-4xl text-ink">Quiz not found</h1>
          <p className="mt-2 text-muted">It may have been deleted.</p>
        </div>
      ) : null}

      {status === "error" ? (
        <p className="mt-6 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          Could not load this quiz. Start the API and refresh this page.
        </p>
      ) : null}

      {status === "ready" && quiz ? (
        <>
          <h1 className="mt-4 font-serif text-4xl break-words tracking-tight text-ink">
            {quiz.title}
          </h1>
          <p className="mt-2 mb-8 text-muted">
            {questionCountLabel(quiz.questions.length)} · {formatDate(quiz.createdAt)}
          </p>
          <div className="space-y-4">
            {quiz.questions.map((question, index) => (
              <QuestionView key={question.id} question={question} index={index} />
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
