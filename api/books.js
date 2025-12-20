import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  // Enhanced CORS headers for Vercel
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
  // Handle preflight requests
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Get environment variables - USE THE SAME NAMES AS VERCEL DASHBOARD
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY; // Changed to match Vercel env var
  
  console.log("Environment check:", {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseKey,
    urlLength: supabaseUrl?.length,
    keyLength: supabaseKey?.length
  });

  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing Supabase environment variables");
    return res.status(500).json({
      error: "Server configuration error. Missing Supabase credentials.",
      details: `URL: ${!!supabaseUrl}, Key: ${!!supabaseKey}`
    });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Handle GET request
    if (req.method === "GET") {
      console.log("📚 GET /api/books called");
      
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase GET error:", error);
        return res.status(500).json({ 
          error: "Database error fetching books",
          details: error.message 
        });
      }
      
      console.log(`✅ Found ${data?.length || 0} books`);
      return res.status(200).json(data || []);
    }

    // Handle POST request
    if (req.method === "POST") {
      console.log("📝 POST /api/books called");
      
      // Parse request body
      let body;
      try {
        body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        console.log("Request body:", body);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        return res.status(400).json({ 
          error: "Invalid JSON in request body" 
        });
      }

      const title = (body?.title || "").trim();
      const author = (body?.author || "Unknown").trim();
      const status = (body?.status || "Want to Read").trim();
      const cover_url = (body?.cover_url || "").trim();

      // Validate required fields
      if (!title) {
        return res.status(400).json({ 
          error: "Book title is required." 
        });
      }

      // Insert into database
      const { data, error } = await supabase
        .from("books")
        .insert([{ 
          title, 
          author, 
          status, 
          cover_url,
          rating: 0
        }])
        .select()
        .single();

      if (error) {
        console.error("Supabase insert error:", error);
        return res.status(500).json({ 
          error: "Database error adding book",
          details: error.message 
        });
      }
      
      console.log("✅ Book added successfully:", data?.id);
      return res.status(201).json(data);
    }

    // Method not allowed
    return res.status(405).json({ 
      error: "Method not allowed. Use GET or POST." 
    });
    
  } catch (error) {
    console.error("❌ Server error:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
}