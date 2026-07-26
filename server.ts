import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

/**
 * Guardian Alert Emergency Server
 * 
 * NOTE ON SECURITY & HTTPS:
 * In a production environment, browser features like navigator.mediaDevices.getUserMedia (Camera)
 * and navigator.geolocation (GPS) require HTTPS or localhost origin.
 * 
 * GEMINI API KEY HANDLING:
 * The Gemini API key is kept strictly server-side via process.env.GEMINI_API_KEY.
 * The client posts emergency dispatch payloads to /api/dispatch without exposing keys.
 */

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Endpoint: Emergency Dispatch Report Generation via Gemini AI
  app.post("/api/dispatch", async (req, res) => {
    try {
      const { service, situationText, latitude, longitude } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      
      // Clearly marked server-side Gemini API key fallback check
      if (!apiKey) {
        console.warn("[Guardian Alert Server] GEMINI_API_KEY is not set in environment.");
        // Return a structured fallback response for demo purposes when key is missing
        return res.json({
          success: true,
          report: `SITUATION: Emergency dispatch request for ${service || "Police"}
PEOPLE: Unspecified (automatic trigger)
INJURIES: None reported
LOCATION: Lat ${latitude || "N/A"}, Lng ${longitude || "N/A"}
PRIORITY: HIGH
RECOMMENDED RESPONSE: ${service || "Police"} (Immediate Unit Dispatch)`,
          isFallback: true,
          message: "Report generated via fallback (GEMINI_API_KEY variable not set in secrets)."
        });
      }

      // Initialize Google Gen AI client with required User-Agent header
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemPrompt = `You are an emergency dispatch assistant. You will receive a raw situation description and GPS coordinates. Output ONLY the following fields, nothing else:

SITUATION: <one line: type of emergency>
PEOPLE: <number and brief description>
INJURIES: <known injuries, or 'none reported'>
LOCATION: <coordinates + any landmark mentioned>
PRIORITY: <HIGH / MEDIUM / LOW>
RECOMMENDED RESPONSE: <one line: police / ambulance / fire>

Do not add commentary, greetings, or extra text.`;

      const userMessage = `Situation: ${situationText || "Emergency triggered, no description provided"}
Coordinates: ${latitude}, ${longitude}
Requested service: ${service || "General Emergency"}`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userMessage,
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: 400,
        },
      });

      const reportText = aiResponse.text || "Report generated without output text.";

      return res.json({
        success: true,
        report: reportText.trim(),
        isFallback: false,
      });
    } catch (error: any) {
      console.error("[Guardian Alert Server] Dispatch Error:", error);
      // Return clear error message to user-facing frontend
      return res.status(500).json({
        success: false,
        error: error.message || "Failed to generate emergency dispatch report via AI.",
        // Provide structured fallback so emergency interface stays functional
        fallbackReport: `SITUATION: Priority dispatch for ${req.body.service || "Emergency Services"}
PEOPLE: Information pending
INJURIES: Unknown / Emergency state
LOCATION: ${req.body.latitude || 0}, ${req.body.longitude || 0}
PRIORITY: HIGH
RECOMMENDED RESPONSE: Immediate ${req.body.service || "First Responder"} Deployment`
      });
    }
  });

  // Vite development middleware or production static server
  if (process.env.NODE_ENV !== "production") {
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Guardian Alert] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
