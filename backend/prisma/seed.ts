import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SAMPLE_TITLE = "Sample: Frontend fundamentals";

async function main() {
  await prisma.quiz.deleteMany({ where: { title: SAMPLE_TITLE } });

  const quiz = await prisma.quiz.create({
    data: {
      title: SAMPLE_TITLE,
      questions: {
        create: [
          {
            type: "BOOLEAN",
            text: "CSS stands for Cascading Style Sheets.",
            position: 0,
            correctAnswer: "true",
          },
          {
            type: "INPUT",
            text: "Which HTML tag marks the largest heading?",
            position: 1,
            correctAnswer: "h1",
          },
          {
            type: "CHECKBOX",
            text: "Which of these are JavaScript frameworks?",
            position: 2,
            options: {
              create: [
                { text: "React", isCorrect: true, position: 0 },
                { text: "Laravel", isCorrect: false, position: 1 },
                { text: "Vue", isCorrect: true, position: 2 },
                { text: "Django", isCorrect: false, position: 3 },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Seeded quiz ${quiz.id}: ${quiz.title}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
