import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

const DEFAULT_PORT = 3000;

function resolvePort(): number {
  const configuredPort = Number(process.env.PORT ?? DEFAULT_PORT);
  return Number.isInteger(configuredPort) && configuredPort > 0 && configuredPort <= 65_535
    ? configuredPort
    : DEFAULT_PORT;
}

async function startServer() {
  const app = express();
  const port = resolvePort();
  const isProduction =
    process.env.NODE_ENV === "production" || process.env.npm_lifecycle_event === "start";

  // Middleware
  app.use(express.json());

  // API Route: Expert Analyze
  app.post("/api/expert/analyze", async (req: any, res: any) => {
    try {
      const { exportLog } = req.body;
      if (!exportLog) {
        return res.status(400).json({ error: "Missing exportLog data in request body." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "GEMINI_API_KEY is not configured in Settings > Secrets." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `You are a world-class real estate acquisition expert and expansion strategist for Captain Culinary and BCA (corporate restaurant developer).
Analyze the following export report and provide structured, highly strategic expert guidance.

EXPORT METADATA:
- File Name: ${exportLog.fileName}
- Timestamp: ${exportLog.timestamp}
- Format: ${exportLog.format}
- Total Acquisitions Locked: ${exportLog.stats.totalAcquisitions}
- Active Concept: ${exportLog.stats.conceptName || "General Food Service"}

LOCKED SITES DETAIL:
${JSON.stringify(exportLog.stats.lockedCities || [], null, 2)}

Please provide a highly professional 4-section executive evaluation:
1. 📈 SECTOR SYNERGY AUDIT: Assess the strength of these selected cities/sites for the active concept (${exportLog.stats.conceptName}).
2. ⚠️ SITE RISK ASSESSMENT: Evaluate potential hurdles, rent burdens, or demographics mismatch.
3. 🗺️ STRATEGIC DEVELOPMENT ROADMAP: Recommended prioritization for rollout (which sites first and when).
4. 🚀 LEASE & CAPITAL OPTIMIZATION: Financial advice on CAPEX, rent ceilings, and labor structures for these locations.

Keep the tone formal, direct, business-oriented, and objective. Use professional formatting with bold headings and markdown.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ analysis: response.text });
    } catch (error: any) {
      console.error("Expert analysis failed:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred." });
    }
  });

  // API Route: Expert Chat
  app.post("/api/expert/chat", async (req: any, res: any) => {
    try {
      const { messages, exportLog } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Missing or invalid messages array." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "GEMINI_API_KEY is not configured in Settings > Secrets." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const formattedContents = messages.map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      }));

      const systemInstruction = `You are a senior real estate acquisition expert and expansion strategist for Captain Culinary and BCA.
You are helping the user analyze their exported data log:
- File: ${exportLog?.fileName || "Unknown"}
- Locked Sites: ${JSON.stringify(exportLog?.stats?.lockedCities || [])}
- Concept: ${exportLog?.stats?.conceptName || "General Food Service"}

Keep your answers strategic, professional, concise, and focused on site selection, demographics, ROI metrics, rent ceilings, and development timelines. Always stay in character as a senior commercial real estate expert.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Expert chat failed:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred." });
    }
  });

  // Vite middleware for development
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Expansion IQ failed to start:", error);
  process.exit(1);
});
