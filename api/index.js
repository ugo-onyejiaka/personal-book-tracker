import dotenv from "dotenv";
dotenv.config();

import express from "express";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";

// ESM __dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Basic CORS (helps when frontend calls /api/*)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// Serve static files from /public
app.use(express.static(path.join(__dirname, "..", "public")));

// ✅ Support either env var name (you currently have SUPABASE_KEY)
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;

// Health/test route
app.get("/api/test", (req, res) => {
  res.json({
    message: "Server is working!",
    environment: {
      supabaseUrlSet: Boolean(SUPABASE_URL),
      supabaseKeySet: Boolean(SUPABASE_ANON_KEY),
    },
  });
});

// Only create supabase client if env is present
const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

// Books API - GET
app.get("/api/books", async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        error: "Missing SUPABASE_URL or SUPABASE_ANON_KEY",
      });
    }

    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Books API - POST
app.post("/api/books", async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        error: "Missing SUPABASE_URL or SUPABASE_ANON_KEY",
      });
    }

    const { title, author, cover_url, status } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const { data, error } = await supabase
      .from("books")
      .insert([
        {
          title,
          author: author || "Unknown",
          cover_url: cover_url || "",
          status: status || "Want to Read",
        },
      ])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.get("/about", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "about.html"));
});

app.get("/add-book", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "add-book.html"));
});

// Local dev listen (Vercel will ignore this)
const PORT = process.env.PORT || 3001;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`✅ Local server running on http://localhost:${PORT}`);
  });
}

export default app;
