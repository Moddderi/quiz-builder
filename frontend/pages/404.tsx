import Head from "next/head";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>Page not found · Quiz Builder</title>
      </Head>
      <h1 className="font-serif text-4xl text-ink">Page not found</h1>
      <p className="mt-2 text-muted">That address is not part of Quiz Builder.</p>
      <Link href="/quizzes" className="btn-primary mt-6">
        Back to quizzes
      </Link>
    </>
  );
}
