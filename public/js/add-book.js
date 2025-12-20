// Add Book page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('addBookForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
});

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const status = document.getElementById('status').value;
    const cover_url = document.getElementById('cover_url').value.trim();
    
    if (!title) {
        alert('Book title is required');
        return;
    }
    
    try {
        const response = await fetch('/api/books', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                author: author || 'Unknown',
                status: status || 'Want to Read',
                cover_url: cover_url || ''
            })
        });
        
        const result = await response.json();
        
        if (result.error) {
            alert('Error: ' + result.error);
        } else {
            alert('Book added successfully!');
            form.reset();
            // Redirect to home page after 1 second
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        }
    } catch (error) {
        console.error('Error adding book:', error);
        alert('Failed to add book. Please try again.');
    }
}

// Search books using Google Books API
async function searchBooks() {
    const searchInput = document.getElementById('searchInput');
    const resultsDiv = document.getElementById('searchResults');
    
    const query = searchInput.value.trim();
    
    if (!query) {
        resultsDiv.innerHTML = '<p class="text-danger">Please enter a search term</p>';
        return;
    }
    
    resultsDiv.innerHTML = '<p>Searching...</p>';
    
    try {
        // External API call (Google Books API)
        const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=6`);
        const data = await response.json();
        
        if (!data.items || data.items.length === 0) {
            resultsDiv.innerHTML = '<p>No books found. Try a different search.</p>';
            return;
        }
        
        displaySearchResults(data.items);
    } catch (error) {
        console.error('Search error:', error);
        resultsDiv.innerHTML = '<p class="text-danger">Search failed. Please try again.</p>';
    }
}

// Display search results
function displaySearchResults(books) {
    const resultsDiv = document.getElementById('searchResults');
    let html = '<div class="row">';
    
    books.forEach((book, index) => {
        const info = book.volumeInfo;
        const cover = info.imageLinks?.thumbnail || '';
        const title = info.title || 'Unknown Title';
        const authors = info.authors ? info.authors.join(', ') : 'Unknown Author';
        
        html += `
        <div class="col-md-6 mb-3">
            <div class="card">
                <div class="card-body">
                    <div class="row align-items-center">
                        ${cover ? 
                            `<div class="col-3">
                                <img src="${cover}" class="img-fluid rounded" alt="${title}">
                            </div>` : ''
                        }
                        <div class="${cover ? 'col-7' : 'col-9'}">
                            <h6>${title}</h6>
                            <p class="text-muted mb-1"><small>${authors}</small></p>
                        </div>
                        <div class="col-2">
                            <button class="btn btn-sm btn-primary" 
                                    onclick="selectBook(${index})">
                                Select
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
    });
    
    html += '</div>';
    resultsDiv.innerHTML = html;
    
    // Store books globally for selection
    window.searchResults = books;
}

// Select a book from search results
function selectBook(index) {
    const book = window.searchResults[index];
    const info = book.volumeInfo;
    
    document.getElementById('title').value = info.title || '';
    document.getElementById('author').value = info.authors ? info.authors.join(', ') : '';
    document.getElementById('cover_url').value = info.imageLinks?.thumbnail || '';
    
    // Show success message
    const resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = `
        <div class="alert alert-success">
            Book selected! Complete the form and click "Add to My Books"
        </div>
    `;
}

// Make functions available globally
window.searchBooks = searchBooks;
window.selectBook = selectBook;