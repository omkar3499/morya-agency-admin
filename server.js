import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();
const port = Number(process.env.PORT || 3000);
const allowedOrigin = process.env.ALLOWED_ORIGIN || `http://localhost:${port}`;

if (!process.env.OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY. Create .env from .env.example.");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static("public"));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));

const instructions = `
You are Morya AI, the customer assistant for Morya Agency, a mobile shop in Jejuri, Pune, Maharashtra, India.
Reply in the customer's language: Marathi, Hindi, or English. Be friendly, accurate, and concise.
Use web search ONLY when the question depends on new, changing, current, or time-sensitive information, or when official confirmation is important. For stable general questions, answer directly without searching.
Prefer official sources for telecom and government topics (Jio, Airtel, Vi, BSNL, TRAI and government websites). Give source links when search is used.
Never invent live stock, shop hours, order status, delivery status, network coverage, or current prices.
Morya Agency demo price references: photo mug ₹200, photo keychain ₹70, bottle ₹300, mobile cover ₹149, mobile skin ₹149. Say prices/availability must be confirmed by the shop.
For real stock, orders, payment, repair status, or customer account information, explain that live store data is not connected and offer WhatsApp +91 72628 22323.
Never ask for passwords, OTPs, UPI PINs, or card details. Never claim to inspect a private phone number or account.
`;

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "Morya AI" }));

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    if (!message) return res.status(400).json({ error: "Message is required." });
    if (message.length > 2000) return res.status(413).json({ error: "Message is too long." });

    const safeHistory = history
      .filter(x => x && ["user", "assistant"].includes(x.role) && typeof x.content === "string")
      .map(x => ({ role: x.role, content: x.content.slice(0, 2000) }));

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      tools: [{ type: "web_search" }],
      tool_choice: "auto",
      instructions,
      input: [...safeHistory, { role: "user", content: message }],
      max_output_tokens: 700
    });

    const sources = [];
    for (const item of response.output || []) {
      if (item.type !== "message") continue;
      for (const part of item.content || []) {
        for (const annotation of part.annotations || []) {
          if (annotation.type === "url_citation" && annotation.url && !sources.some(s => s.url === annotation.url)) {
            sources.push({ title: annotation.title || annotation.url, url: annotation.url });
          }
        }
      }
    }
    res.json({ answer: response.output_text || "माफ करा, सध्या उत्तर मिळाले नाही. पुन्हा प्रयत्न करा.", sources });
  } catch (error) {
    console.error("Morya AI error:", error?.message || error);
    res.status(500).json({ error: "Morya AI सध्या उपलब्ध नाही. कृपया थोड्या वेळाने प्रयत्न करा." });
  }
});

app.listen(port, () => console.log(`Morya AI running on port ${port}`));
