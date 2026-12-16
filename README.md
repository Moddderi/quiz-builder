# Quiz Builder

A small full-stack app for creating quizzes and reading them back. It is a builder, not a quiz player: the detail page shows the question structure and the correct answers, and nothing is submitted as an attempt.

## Stack

- **Frontend:** Next.js (Pages Router), React, TypeScript, Tailwind CSS, Zod
- **Backend:** Express, TypeScript, Prisma, SQLite, Zod

SQLite is a single file (`backend/prisma/dev.db`), so there is no separate database server to install. Prisma can point at PostgreSQL later by changing the datasource in `backend/prisma/schema.prisma` and `DATABASE_URL`.

## Project layout

```
backend/
  prisma/schema.prisma          database models
  prisma/seed.ts                sample quiz
  src/index.ts                  starts the HTTP server
  src/app.ts                    CORS, JSON, routes, errors
  src/routes/quizzes.ts         URL → controller
  src/controllers/quiz.controller.ts
  src/services/quiz.service.ts  Prisma calls
  src/validation/quiz.schema.ts request body rules
frontend/
  pages/                        routes: /, /create, /quizzes, /quizzes/:id
  components/                   layout, form, question editor, read-only question
  services/api.ts               fetch wrapper for the API
  lib/quizSchema.ts             same validation rules, used before submit
  lib/questions.ts              form state and the payload sent to the API
```

The form keeps one shape for every question (`text`, `correctAnswer`, `options`). Before submit, `toCreateQuizInput()` keeps only the fields that belong to the selected type. The API schema is a Zod discriminated union, so a boolean question cannot be saved with checkbox options.

## Prerequisites

- Node.js 20 or newer
- npm

## Run the backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

The API listens on [http://localhost:4000](http://localhost:4000).

`prisma migrate dev` creates `backend/prisma/dev.db` and applies the SQL in `prisma/migrations`. Run `npm run db:seed` whenever you want the sample quiz. Running the seed again replaces the quiz titled `Sample: Frontend fundamentals` and leaves other quizzes alone.

## Run the frontend

Open a second terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The app is at [http://localhost:3000](http://localhost:3000).

`NEXT_PUBLIC_API_URL` must match the API, and `FRONTEND_URL` in the backend `.env` must match the Next.js origin. If the ports differ, update both values and restart.

## Create a sample quiz

Either run the seed above, or create one in the UI:

1. Open [http://localhost:3000/create](http://localhost:3000/create).
2. Enter a title.
3. Add a True / False question and pick the correct value.
4. Add a Short answer question and type the expected text.
5. Add a Multiple choice question, fill in at least two options, and tick every correct one.
6. Submit. The app opens the new quiz.

The same request from the terminal:

```bash
curl -X POST http://localhost:4000/quizzes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "HTTP basics",
    "questions": [
      {
        "type": "BOOLEAN",
        "text": "A GET request is used to read data.",
        "correctAnswer": "true"
      },
      {
        "type": "INPUT",
        "text": "Which status code means not found?",
        "correctAnswer": "404"
      },
      {
        "type": "CHECKBOX",
        "text": "Which methods can send a body?",
        "options": [
          { "text": "POST", "isCorrect": true },
          { "text": "GET", "isCorrect": false },
          { "text": "PUT", "isCorrect": true }
        ]
      }
    ]
  }'
```

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/quizzes` | Create a quiz |
| `GET` | `/quizzes` | List titles and question counts |
| `GET` | `/quizzes/:id` | Full quiz, including questions |
| `DELETE` | `/quizzes/:id` | Delete a quiz and its questions |

A quiz body looks like this:

```json
{
  "title": "JavaScript basics",
  "questions": [
    { "type": "BOOLEAN", "text": "Is JavaScript single-threaded?", "correctAnswer": "true" },
    { "type": "INPUT", "text": "What does DOM stand for?", "correctAnswer": "Document Object Model" },
    {
      "type": "CHECKBOX",
      "text": "Which of these run in the browser?",
      "options": [
        { "text": "React", "isCorrect": true },
        { "text": "Prisma", "isCorrect": false }
      ]
    }
  ]
}
```

Invalid bodies return `400` with `{ "message": "Validation failed", "errors": ... }`. An unknown id returns `404`.

## How a create request moves

1. `quizRouter` matches `POST /quizzes`.
2. `asyncHandler` runs the controller and forwards a thrown error to the error middleware. Express 4 does not do that on its own.
3. `createQuizSchema` checks the body. Boolean and short-answer questions must include `correctAnswer`. Checkbox questions must include at least two options and one correct option.
4. `quizService.create` writes the quiz, questions, and options in one Prisma call. `position` is the order from the array.
5. The response is the saved quiz, and the form redirects to `/quizzes/:id`.

Deleting a quiz deletes its questions and options because the relations use `onDelete: Cascade`.

## Checks

```bash
cd backend && npm run lint && npm run format:check
cd frontend && npm run lint && npm run format:check
```

`npm run format` writes Prettier changes. `.env` and `.env.local` are local only and are not meant to be committed. `.env.example` shows the required keys.
