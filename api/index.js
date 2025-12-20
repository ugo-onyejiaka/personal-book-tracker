const express = require('express');
const path = require('path');
require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());

// Serve static files from /public
app.use(express.static(path.join(__dirname, '..', 'public')));

// Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Test route
app.get('/api/test', (req, res) => {
  console.log('Test API called');
  res.json({ message: 'Server is working!' });
});

// Serve HTML pages
app.get('/', (req, res) => {
  console.log('Home page requested');
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.get('/about', (req, res) => {
  console.log('About page requested');
  res.sendFile(path.join(__dirname, '..', 'public', 'about.html'));
});

app.get('/add-book', (req, res) => {
  console.log('Add book page requested');
  res.sendFile(path.join(__dirname, '..', 'public', 'add-book.html'));
});

// GET all books from database
app.get('/api/books', async (req, res) => {
  try {
    console.log('Fetching books from Supabase...');
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: error.message });
    }
    
    console.log(`Found ${data.length} books`);
    return res.json(data);
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Server error fetching books.' });
  }
});

// POST - add new book to database
app.post('/api/books', async (req, res) => {
  try {
    const { title, author, cover_url, status } = req.body;
    console.log('Adding book:', title);

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('books')
      .insert([{
        title,
        author: author || 'Unknown',
        cover_url: cover_url || '',
        status: status || 'Want to Read'
      }])
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return res.status(500).json({ error: error.message });
    }
    
    console.log('Book added successfully:', data.id);
    return res.status(201).json(data);
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Server error adding book.' });
  }
});

// Start server
const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`✅ Server is running on port ${port}`);
  console.log(`🌐 Open your browser and go to: http://localhost:${port}`);
  console.log(`📚 API test: http://localhost:${port}/api/test`);
  console.log(`📖 Books API: http://localhost:${port}/api/books`);
});

// Handle errors
app.on('error', (error) => {
  console.error('❌ Server error:', error);
});