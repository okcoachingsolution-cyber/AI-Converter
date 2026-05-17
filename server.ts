import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for P2I Analysis
  app.post("/api/analyze", async (req, res) => {
    try {
      const { context, statement } = req.body;

      if (!statement || statement.length < 10) {
        return res.status(400).json({ error: "Please enter a valid statement (min 10 characters)." });
      }

      const prompt = `
        Analyze the following conflict statement within the specified context using the Harvard Negotiation Project framework (Position to Interest).
        
        Context: ${context}
        Position (Statement): "${statement}"
        
        Task:
        1. Summarize the surface 'Position'.
        2. Identify the underlying 'Interests' categorized into Needs, Fears, and Desires.
        3. Determine the 'Emotional Level' (Low, Medium, High).
        4. Draft an 'Active Listening' statement that acknowledges interests without necessarily agreeing with the position.
        5. Create a 'Reframing Question' to shift the focus from the opposing positions to collaborative problem-solving.
        
        IMPORTANT: All output content (positionSummary, all fields in interests, activeListening, reframedQuestion) MUST be written in Korean.
        
        Guidelines:
        - Interests should not be mere synonyms of the position. (e.g., "I want more time" -> Interest: "Security and quality assurance" or "Fear of failure due to rushing")
        - The reframing question must be cooperative and neutral.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              emotionLevel: { type: Type.STRING, description: "Low, Medium, or High" },
              positionSummary: { type: Type.STRING },
              interests: {
                type: Type.OBJECT,
                properties: {
                  needs: { type: Type.STRING },
                  fears: { type: Type.STRING },
                  desires: { type: Type.STRING }
                },
                required: ["needs", "fears", "desires"]
              },
              activeListening: { type: Type.STRING },
              reframedQuestion: { type: Type.STRING }
            },
            required: ["emotionLevel", "positionSummary", "interests", "activeListening", "reframedQuestion"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      res.json(result);
    } catch (error: any) {
      console.error("Gemini Analysis Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze statement." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
