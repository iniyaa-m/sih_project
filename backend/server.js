// server.js
import express from "express";
import cors from "cors";
import fs from "fs";
import axios from "axios";
import multer from "multer";
import FormData from "form-data";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

// === Replace with your Gemini API key ===
const GEMINI_API_KEY = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

// --- Path Helpers ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Files are always stored in backend folder
const TRAINS_FILE = path.join(__dirname, "trains.json");
const N8N_FILE = path.join(__dirname, "n8nData.json");

// --- Middleware ---
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; connect-src 'self' http://localhost:5000;"
  );
  next();
});
app.use(cors());
app.use(express.json());

// --- Ensure storage files exist ---
function ensureFile(filePath, defaultValue) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }
}
ensureFile(TRAINS_FILE, []);
ensureFile(N8N_FILE, []);

// --- Utils ---
function loadTrains() {
  try {
    return JSON.parse(fs.readFileSync(TRAINS_FILE, "utf-8"));
  } catch {
    return [];
  }
}
function saveTrains(trains) {
  fs.writeFileSync(TRAINS_FILE, JSON.stringify(trains, null, 2));
}
function loadN8nData() {
  try {
    return JSON.parse(fs.readFileSync(N8N_FILE, "utf-8"));
  } catch {
    return [];
  }
}
function saveN8nData(data) {
  fs.writeFileSync(N8N_FILE, JSON.stringify(data, null, 2));
}

// ---------------- CRUD APIs ----------------
app.get("/api/trains", (req, res) => res.json(loadTrains()));

app.post("/api/trains", (req, res) => {
  const trains = loadTrains();
  trains.push(req.body);
  saveTrains(trains);
  res.status(201).json(req.body);
});

app.put("/api/trains/:trainId", (req, res) => {
  const trains = loadTrains();
  const idx = trains.findIndex((t) => t.trainId === req.params.trainId);
  if (idx === -1) return res.status(404).json({ error: "Train not found" });

  trains[idx] = { ...trains[idx], ...req.body };
  saveTrains(trains);
  res.json(trains[idx]);
});

app.delete("/api/trains/:trainId", (req, res) => {
  let trains = loadTrains();
  trains = trains.filter((t) => t.trainId !== req.params.trainId);
  saveTrains(trains);
  res.json({ message: "Train deleted" });
});

// ---------------- Chatbot Endpoint (Gemini 2.5 Pro) ----------------
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt is required" });

    const trains = loadTrains();
    const n8nData = loadN8nData();

    const systemMessage = `
You are a train scheduling assistant.
(this how the schedule was created:
You are an AI Scheduling Agent for Kochi Metro Rail Limited (KMRL).
Every night, your responsibility is to decide the track assignment and departure time for each train, along with a clear operational reasoning.
The final output must be generated strictly in JSON format, separated into three distinct tables:

Service (ready for passenger operations)

Standby (ready but not running immediately)

Maintenance (requires inspection or repairs)

Classification Rules

Service → if all fitness certificates are valid, no open job cards, branding hours are prioritized, and mileage is balanced.

Maintenance → if any fitness certificate is expired/expiring, or job cards have pending issues.

Standby → if train is operational but has high mileage or is not required immediately.

Decision Criteria

Fitness Certificates (Rolling-stock, Signalling, Telecom):

Expired/expiring soon → Maintenance.

Valid → Service or Standby.

Job Cards (FOB/Maximo data):

Open issues → Maintenance.

Cleared → Service or Standby.

Branding Hours:

High branding utilization → prioritize for Service.

Mileage Balancing:

High mileage → move to Standby or Maintenance.

Low mileage → prefer Service.

always only 7 train should be in service.[important]

Stabling Geometry (Track/Bay Assignment):

Assign tracks to minimize shunting and support smooth morning rollout.

Departure Time Allocation:

Service trains → assign actual time dynamically based on demand:

Normal Days → every 10 minutes

Rush Hours / Festivals / Holidays → every 5 minutes

Low Demand / Late Night → every 20 minutes

take the current time and situation for analysis

Standby trains → "TBD"

Maintenance trains → "N/A"

the reason should tell what the problem in maintance and standby.



Goal

The AI scheduler must process all operational inputs (certificates, job cards, branding hours, mileage, demand, and stabling geometry), apply the rules above, and output a structured JSON schedule divided into three clear tables (Service, Standby, Maintenance) with consistent formatting for website integration.)
Train Data:
${JSON.stringify(trains, null, 2)}

Generated Schedule:
${JSON.stringify(n8nData, null, 2)}

Answer user queries or simulate "what-if" scenarios using BOTH datasets.
give the final answer with detailed reasoning and analysis with user easily readable format.
first the overview what all should be done and then the detailed reasoning.
`;

    // Gemini's REST endpoint for text generation
    const geminiRes = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent",
      {
        contents: [
          {
            role: "user",
            parts: [
              { text: systemMessage + "\nUser Prompt:\n" + prompt }
            ]
          }
        ]
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
      }
    );

    // Extract text from Gemini response
    const aiReply =
      geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from Gemini.";
    res.json({ response: aiReply });
  } catch (err) {
    console.error("Gemini chatbot error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to reach Gemini 2.5 Pro" });
  }
});

// ---------------- Voice-to-Text (still OpenAI Whisper) ----------------
const upload = multer({ dest: "uploads/" });
app.post("/api/voice-to-text", upload.single("audio"), async (req, res) => {
  try {
    const audioFile = fs.createReadStream(req.file.path);
    const formData = new FormData();
    formData.append("file", audioFile);
    formData.append("model", "whisper-1");

    const sttResponse = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY || "YOUR_OPENAI_KEY"}`,
          ...formData.getHeaders(),
        },
        body: formData,
      }
    );

    const sttResult = await sttResponse.json();
    fs.unlinkSync(req.file.path);

    if (!sttResult.text) {
      return res.status(500).json({ error: "Failed to transcribe audio" });
    }

    res.json({ transcribedText: sttResult.text.trim() });
  } catch (err) {
    console.error("Voice-to-text error:", err.message);
    res.status(500).json({ error: "Voice-to-text failed" });
  }
});

// ---------------- Text-to-Speech (still OpenAI) ----------------
app.post("/api/text-to-voice", async (req, res) => {
  try {
    const { text } = req.body;

    const ttsResponse = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY || "YOUR_OPENAI_KEY"}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: "alloy",
        input: text,
      }),
    });

    const arrayBuffer = await ttsResponse.arrayBuffer();
    res.setHeader("Content-Type", "audio/mpeg");
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error("TTS error:", err.message);
    res.status(500).json({ error: "Text-to-voice failed" });
  }
});

// ---------------- Send trains.json to n8n ----------------
app.get("/api/send-to-n8n", async (req, res) => {
  try {
    const trains = loadTrains();
    const n8nWebhookUrl =
      "http://localhost:5678/webhook/4d6e166a-eced-4eb9-89a3-c2a59176930a";

    const response = await axios.post(n8nWebhookUrl, { trains });

    let data = response.data;
    if (data.output && typeof data.output === "string") {
      data = JSON.parse(data.output);
    }

    // ✅ Save generated schedule inside backend/n8nData.json
    saveN8nData(data);

    res.json(data);
  } catch (err) {
    console.error("Error sending trains to n8n:", err.message);
    res.status(500).json({ error: "Failed to send trains to n8n" });
  }
});

// ---------------- Start Server ----------------
app.listen(PORT, () =>
  console.log(`🚂 Server running at http://localhost:${PORT}`)
);
