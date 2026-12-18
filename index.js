import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

const app = express();
const port = process.env.PORT || 3000;

const modelOptions = [
  { id: "gemini-3.6-flash", name: "Gemini 3.6 Flash" },
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite" },
];
const modelIds = new Set(modelOptions.map(({ id }) => id));

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

const chatSchema = new mongoose.Schema(
  {
    user_prompt: {
      type: String,
      required: true,
      trim: true,
    },
    ai_response: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

const Chat = mongoose.model("chat", chatSchema);

let databaseConnection;

async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!databaseConnection) {
    databaseConnection = mongoose
      .connect(process.env.MONGO_URI)
      .catch((error) => {
        databaseConnection = undefined;
        throw error;
      });
  }

  await databaseConnection;
}

app.use(async (_req, _res, next) => {
  await connectToDatabase();
  next();
});

function getSelectedModel(value) {
  return typeof value === "string" && modelIds.has(value) ? value : "";
}

app.get("/", async (req, res) => {
  const chats = await Chat.find().sort({ createdAt: 1 });
  res.render("home", {
    chats,
    modelOptions,
    selectedModel: getSelectedModel(req.query.model),
    error: "",
    prompt: "",
  });
});

app.post("/new", async (req, res) => {
  const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
  const selectedModel = getSelectedModel(req.body.model);
  const chats = await Chat.find().sort({ createdAt: 1 });

  if (!prompt || !selectedModel) {
    return res.status(400).render("home", {
      chats,
      modelOptions,
      selectedModel,
      error: !prompt ? "Enter an anime question before sending." : "Choose a Gemini model.",
      prompt,
    });
  }

  const messages = chats.flatMap((chat) => [
    { role: "user", content: chat.user_prompt },
    { role: "assistant", content: chat.ai_response },
  ]);
  messages.push({ role: "user", content: prompt });

  let text;
  try {
    const result = await generateText({
      model: google(selectedModel),
      system:
        "You are an anime information assistant. Answer questions about anime, manga, characters, studios, genres, and watch order with clear, helpful information. Be careful about spoilers: warn the user before sharing major plot spoilers. If you are unsure about a fact, say so instead of inventing details. For unrelated questions, politely guide the conversation back to anime.",
      messages,
    });
    text = result.text;
  } catch (error) {
    console.error("Failed to generate an anime answer:", error);
    return res.status(502).render("home", {
      chats,
      modelOptions,
      selectedModel,
      error: "The AI could not answer right now. Check your API key and try again.",
      prompt,
    });
  }

  await Chat.create({ user_prompt: prompt, ai_response: text });
  res.redirect(`/?model=${encodeURIComponent(selectedModel)}`);
});

export default app;

if (process.env.VERCEL !== "1") {
  connectToDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server is running at: http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("Could not connect to MongoDB:", error);
      process.exitCode = 1;
    });
}
