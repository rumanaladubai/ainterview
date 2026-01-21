import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// Health check (VERY IMPORTANT)
app.get("/", (req, res) => {
  res.send("AI Interview Backend is running");
});

// Chat endpoint
app.post("/chat", async (req, res) => {
  try {
    const { history = [], message = "", jobTitle = "", jobDescription = "" } = req.body;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content: `You are an AI interviewer for the role: ${jobTitle}. ${jobDescription}`
            },
            ...history,
            {
              role: "user",
              content: message || "Start the interview"
            }
          ],
          temperature: 0.6
        })
      }
    );

    const data = await response.json();

    res.json({
      reply: data.choices[0].message.content
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Backend running on port", PORT);
});
