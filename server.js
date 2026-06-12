const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const Groq = require("groq-sdk");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.post("/chat", async (req, res) => {
  try {
    const { question, rows, headers } = req.body;

    console.log("QUESTION:", question);
    console.log("ROWS:", rows?.length);
    console.log("HEADERS:", headers);

    if (!question) {
      return res.status(400).json({
        error: "Question is required",
      });
    }

    if (!rows || rows.length === 0) {
      return res.status(400).json({
        error: "No dataset available",
      });
    }

    const dataset = JSON.stringify(
      rows.slice(0, 100),
      null,
      2
    );

    const prompt = `
You are a data analysis assistant.

Dataset Headers:
${headers.join(", ")}

Dataset:
${dataset}

Question:
${question}

Answer only from the dataset.
`;

    const response =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

    const answer =
      response.choices?.[0]?.message?.content ||
      "No answer found.";

    res.json({ answer });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.listen(5000, () => {
  console.log("✅ Server Running On Port 5000");
});