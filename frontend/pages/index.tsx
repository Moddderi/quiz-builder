import { QUESTION_TYPES } from "@/lib/questions";
import Head from "next/head";
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <Head>
        <title>Quiz Builder</title>
      </Head>
      <p className="text-sm font-semibold tracking-wide text-blue uppercase">Quiz Builder</p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl tracking-tight text-ink sm:text-5xl">
        Build a quiz, then open it again later.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Add true/false questions, short answers, and multiple choice. The list keeps every quiz
        until you delete it.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/create" className="btn-primary">
          Create a quiz
        </Link>
        <Link href="/quizzes" className="btn-secondary">
          View quizzes
        </Link>
      </div>
      <ul className="mt-12 grid gap-3 sm:grid-cols-3">
        {QUESTION_TYPES.map((type, index) => (
          <li
            key={type.value}
            className="lift rise-in rounded-2xl border border-line bg-white p-4 shadow-card"
            style={{ animationDelay: `${120 + index * 80}ms` }}
          >
            <p className="font-semibold text-ink">{type.label}</p>
            <p className="mt-1 text-sm text-muted">{type.hint}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
