# Anime Chat

Anime Chat is an anime information assistant built from the `Session-4/ai-app` starter in Saqib Bedar's WAD-324-TA repository.

## Features

- Anime-focused system prompt with spoiler-aware responses.
- Conversation history stored in MongoDB and sent back to Gemini as context.
- Dropdown to select Gemini 3.6 Flash or Gemini 3.5 Flash-Lite.
- Responsive chat interface.

## Tech stack

- Node.js and Express
- EJS
- MongoDB and Mongoose
- Vercel AI SDK with Google's Gemini provider

## Environment variables

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `MONGO_URI`

## Run locally

1. Install Node.js and make sure MongoDB is available (MongoDB Atlas works).
2. From this folder, install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env` and set both environment variables in `.env`.
4. Start the app:

   ```sh
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Live app

Add the deployed Vercel URL here after deployment.
