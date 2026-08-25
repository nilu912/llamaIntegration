const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const OpenAI = require('openai');

dotenv.config();

const LLAMA_URL = process.env.LLAMA_URL;

const connectMongoDB = require("./config/db");
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
connectMongoDB();

/* ─── OpenAI client ──────────────────────────────────────── */
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

/* ─── Routes ─────────────────────────────────────────────── */
app.use("/api/user", authRoutes);

/**
 * POST /api/ollama
 * Proxy to local Ollama/Llama instance
 */
app.post("/api/ollama", async (req, res) => {
    const { prompt, model, stream } = req.body;

    if (!prompt || !model) {
        return res.status(400).json({ message: "prompt and model are required" });
    }

    try {
        const response = await axios.post(LLAMA_URL, { prompt, model, stream: stream ?? false });

        if (response?.data?.done) {
            res.status(200).send(response.data);
        } else {
            res.status(502).json({ message: "Ollama did not return a completed response" });
        }
    } catch (e) {
        console.error("[Ollama error]", e.message);
        res.status(500).json({ message: e.message || "Ollama request failed" });
    }
});

/**
 * POST /api/openai
 * Chat completions via OpenAI SDK (supports full conversation history)
 * Body: { model, messages: [{role, content}], systemPrompt? }
 */
app.post("/api/openai", async (req, res) => {
    const { model, messages, systemPrompt } = req.body;

    if (!model || !messages || !Array.isArray(messages)) {
        return res.status(400).json({ message: "model and messages array are required" });
    }

    if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "OpenAI API key is not configured on the server" });
    }

    // Build the messages array for OpenAI
    const openaiMessages = [
        {
            role: "system",
            content: systemPrompt || "You are a helpful, concise, and knowledgeable AI assistant.",
        },
        ...messages.map((m) => ({
            role: m.role,       // "user" | "assistant"
            content: m.content,
        })),
    ];

    try {
        const completion = await openai.chat.completions.create({
            model,
            messages: openaiMessages,
            temperature: 0.7,
            max_tokens: 2048,
        });

        const choice = completion.choices[0];

        res.status(200).json({
            model: completion.model,
            response: choice.message.content,
            role: choice.message.role,
            finish_reason: choice.finish_reason,
            usage: completion.usage,
        });
    } catch (e) {
        console.error("[OpenAI error]", e.message);

        // Surface OpenAI-specific error messages clearly
        const status = e.status || 500;
        res.status(status).json({ message: e.message || "OpenAI request failed" });
    }
});

/* Legacy route — kept for backwards compat, proxies to ollama */
app.post("/api", async (req, res) => {
    const { prompt, model, stream } = req.body;

    try {
        const response = await axios.post(LLAMA_URL, { prompt, model, stream: stream ?? false });
        if (response?.data?.done) {
            res.status(200).send(response.data);
        } else {
            res.status(502).json({ message: "No completed response from Ollama" });
        }
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: e.message });
    }
});

/* ─── Start ──────────────────────────────────────────────── */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Express running on port ${PORT}`));
