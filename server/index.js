import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3001);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin: process.env.NODE_ENV === "production" ? false : "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const demoStories = [
  (w) => `Once upon a time, a curious little explorer discovered that the world was bigger than it seemed. One bright morning, ${w[0]} appeared beside an old garden gate. Nearby, ${w[1]} was waiting for a friend, and high above them ${w[2]} sparkled in the sunshine.

Together, they followed a winding path through a meadow, helped a tiny bird find its way home, and discovered a secret picnic spot under a rainbow. They learned that the best adventures happen when everyone brings something special.

As the stars came out, the three friends headed home, tired and happy. They knew that a little kindness could turn an ordinary day into a wonderful story. The end.`,
  (w) => `In a quiet corner of a magical forest, there lived a brave young dreamer. One day, a mysterious sound led them to ${w[0]}. It was sitting beside ${w[1]}, which seemed to be guarding an important secret. Then, from behind a tree, ${w[2]} appeared!

The three new friends set off to solve the mystery. They crossed a babbling brook, shared their snacks with a shy hedgehog, and worked together when the path became confusing. Nobody had all the answers, but each friend had a good idea.

At last, they found a lantern that glowed brighter whenever someone did a kind thing. They carried it back to the forest, where its warm light made everyone smile. The end.`
];

app.get("/api/health", (_req, res) => res.json({ status: "ok", mode: openai ? "ai" : "demo" }));

app.post("/api/story", async (req, res) => {
  const { words, age, style, length } = req.body ?? {};
  if (!Array.isArray(words) || words.length !== 3 ||
      words.some((w) => typeof w !== "string" || !/^[\p{L}\p{M}\p{N}'’-]{1,30}$/u.test(w.trim()))) {
    return res.status(400).json({ error: "Please provide exactly three words (up to 30 characters each)." });
  }

  const safeWords = words.map((w) => w.trim());
  const safeAge = [4, 6, 8, 10, 12].includes(Number(age)) ? Number(age) : 6;
  const safeStyle = ["Adventure", "Bedtime", "Funny", "Magical"].includes(style) ? style : "Adventure";
  const safeLength = ["Short", "Medium", "Long"].includes(length) ? length : "Medium";

  try {
    if (!openai) {
      const story = demoStories[Math.floor(Math.random() * demoStories.length)](safeWords);
      return res.json({
        title: `The Little Mystery of ${safeWords[0]}`,
        story,
        lesson: "Kindness and teamwork make every adventure brighter.",
        mode: "demo"
      });
    }

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.8,
      max_tokens: safeLength === "Short" ? 450 : safeLength === "Long" ? 1100 : 700,
      messages: [
        {
          role: "system",
          content: "You are a thoughtful children's story author. Write original, age-appropriate stories that are warm, imaginative, inclusive and reassuring. Avoid graphic danger, frightening intensity, profanity, stereotypes and unsafe instructions. All three supplied words must appear naturally and meaningfully. Give the story a clear beginning, middle and satisfying ending. Return valid JSON only with keys title, story and lesson."
        },
        {
          role: "user",
          content: `Write a ${safeLength.toLowerCase()} ${safeStyle.toLowerCase()} story for a child aged ${safeAge}. Use these three words: ${safeWords.join(", ")}. Include a gentle positive takeaway. Return JSON only.`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    if (!result.title || !result.story || !result.lesson) throw new Error("Incomplete story response");
    return res.json({ ...result, mode: "ai" });
  } catch (error) {
    console.error("Story generation failed:", error.message);
    return res.status(502).json({ error: "The story couldn't be created just now. Please try again." });
  }
});

if (process.env.NODE_ENV === "production") {
  const distPath = path.resolve(__dirname, "../dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
}

app.listen(port, () => console.log(`Three Little Words server listening on http://localhost:${port}`));
