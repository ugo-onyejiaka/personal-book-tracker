document.addEventListener('DOMContentLoaded', async () => {
  console.log('App loaded');

  try {
    const res = await fetch('/api/books');
    const books = await res.json();
    console.log('Books:', books);

    const grid = document.getElementById('bookGrid');
    grid.innerHTML = '';

    books.forEach(book => {
      const div = document.createElement('div');
      div.className = 'col-12 mb-2';
      div.innerHTML = `
        <div class="card">
          <div class="card-body">
            <strong>${book.title}</strong><br>
            <small>${book.author || 'Unknown'}</small>
          </div>
        </div>
      `;
      grid.appendChild(div);
    });
  } catch (err) {
    console.error(err);
  }
});
