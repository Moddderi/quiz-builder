import { QuizForm } from "@/components/QuizForm";
import Head from "next/head";

export default function CreateQuizPage() {
  return (
    <>
      <Head>
        <title>New quiz · Quiz Builder</title>
      </Head>
      <h1 className="font-serif text-4xl tracking-tight text-ink">New quiz</h1>
      <p className="mt-2 mb-8 max-w-xl text-muted">
        Give the quiz a title, then add one or more questions. You can mix all three types.
      </p>
      <QuizForm />
    </>
  );
}
