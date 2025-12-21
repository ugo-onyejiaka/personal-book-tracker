module.exports = (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
  
    return res.status(200).json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      environment: {
        supabaseUrl: process.env.SUPABASE_URL ? "✅ Set" : "❌ Missing",
        supabaseKey: process.env.SUPABASE_ANON_KEY ? "✅ Set" : "❌ Missing",
      },
    });
  };
  