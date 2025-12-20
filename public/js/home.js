// public/js/home.js

document.addEventListener("DOMContentLoaded", () => {
    setupChart();
    loadBooks();
  });
  
  async function loadBooks() {
    const grid = document.getElementById("bookGrid");
  
    try {
      if (grid) {
        grid.innerHTML = `
          <div class="col-12 text-center p-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2 mb-0">Loading books...</p>
          </div>
        `;
      }
  
      const res = await fetch("/api/books");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
  
      const books = await res.json();
      displayBooks(books);
      updateStats(books);
      updateChart(books);
    } catch (err) {
      console.error("Error loading books:", err);
      if (grid) {
        grid.innerHTML = `
          <div class="col-12">
            <div class="alert alert-danger mb-0">
              Failed to load books. Please refresh and try again.
            </div>
          </div>
        `;
      }
    }
  }
  
  function displayBooks(books) {
    const grid = document.getElementById("bookGrid");
    if (!grid) return;
  
    if (!Array.isArray(books) || books.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="alert alert-info mb-0">
            No books yet. <a href="/add-book">Add your first book!</a>
          </div>
        </div>
      `;
      return;
    }
  
    const html = books
      .map((book) => {
        const title = escapeHtml(book.title || "Untitled");
        const author = escapeHtml(book.author || "Unknown");
        const coverUrl = (book.cover_url || "").trim();
        const status = normalizeStatus(book.status);
        const badge = badgeClass(status);
  
        const added = book.created_at
          ? new Date(book.created_at).toLocaleDateString()
          : "";
  
        const cover = coverUrl
          ? `<img src="${coverUrl}" alt="${title} cover" class="book-cover" />`
          : `<div class="no-cover">No Cover</div>`;
  
        return `
          <div class="col-12 mb-4">
            <div class="book-row">
              <div class="book-cover-wrap">
                ${cover}
              </div>
              <div class="book-meta">
                <div class="book-title">${title}</div>
                <div class="book-author">${author}</div>
                <div class="book-bottom">
                  <span class="badge ${badge}">${status}</span>
                  <span class="book-added">Added: ${added}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  
    grid.innerHTML = html;
  
    // Optional: if you already have custom CSS, these classes just hook into it.
    // If not, your Bootstrap layout will still keep it clean.
  }
  
  function setupChart() {
    const canvas = document.getElementById("readingChart");
    if (!canvas || typeof Chart === "undefined") return;
  
    // Plugin to write text in the center (your screenshot shows 100% Want to Read)
    const centerTextPlugin = {
      id: "centerTextPlugin",
      afterDraw(chart) {
        const { ctx } = chart;
        const dataset = chart.data.datasets[0];
        if (!dataset || !dataset.data) return;
  
        const total = dataset.data.reduce((a, b) => a + b, 0);
        if (!total) return;
  
        // Find the largest slice to label
        const maxVal = Math.max(...dataset.data);
        const idx = dataset.data.indexOf(maxVal);
        const label = chart.data.labels[idx] || "";
        const pct = Math.round((maxVal / total) * 100);
  
        const meta = chart.getDatasetMeta(0);
        if (!meta || !meta.data || !meta.data[0]) return;
  
        // Center of chart area
        const centerX = chart.chartArea.left + chart.chartArea.width / 2;
        const centerY = chart.chartArea.top + chart.chartArea.height / 2;
  
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
  
        ctx.font = "bold 26px system-ui, -apple-system, Segoe UI, Roboto, Arial";
        ctx.fillStyle = "#111";
        ctx.fillText(`${pct}%`, centerX, centerY - 10);
  
        ctx.font = "14px system-ui, -apple-system, Segoe UI, Roboto, Arial";
        ctx.fillStyle = "#555";
        ctx.fillText(`${label}`, centerX, centerY + 16);
  
        ctx.restore();
      },
    };
  
    Chart.register(centerTextPlugin);
  
    window.readingChart = new Chart(canvas.getContext("2d"), {
      type: "pie",
      data: {
        labels: ["Want to Read", "Currently Reading", "Finished"],
        datasets: [
          {
            data: [0, 0, 0],
            backgroundColor: ["#36A2EB", "#FFCE56", "#4BC0C0"],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" },
        },
      },
    });
  }
  
  function updateChart(books) {
    if (!window.readingChart) return;
  
    const counts = getCounts(books);
  
    window.readingChart.data.datasets[0].data = [
      counts.want,
      counts.reading,
      counts.finished,
    ];
  
    window.readingChart.update();
  }
  
  function updateStats(books) {
    const counts = getCounts(books);
  
    setText("totalBooks", counts.total);
    setText("wantToRead", counts.want);
    setText("currentlyReading", counts.reading);
    setText("finished", counts.finished);
  
    // If your newer HTML uses these IDs instead, this still won’t break anything:
    setText("totalCount", counts.total);
    setText("wantToReadCount", counts.want);
    setText("readingCount", counts.reading);
    setText("finishedCount", counts.finished);
  }
  
  function getCounts(books) {
    const counts = { total: 0, want: 0, reading: 0, finished: 0 };
    if (!Array.isArray(books)) return counts;
  
    counts.total = books.length;
  
    for (const b of books) {
      const status = normalizeStatus(b.status);
      if (status === "Want to Read") counts.want++;
      else if (status === "Currently Reading") counts.reading++;
      else if (status === "Finished") counts.finished++;
      else counts.want++;
    }
  
    return counts;
  }
  
  function normalizeStatus(statusRaw) {
    const s = (statusRaw || "").trim();
  
    // Accept either wording (your DB/old code used "Reading")
    if (s === "Reading" || s === "Currently Reading") return "Currently Reading";
    if (s === "Finished") return "Finished";
    return "Want to Read";
  }
  
  function badgeClass(status) {
    if (status === "Want to Read") return "bg-primary";
    if (status === "Currently Reading") return "bg-warning text-dark";
    if (status === "Finished") return "bg-success";
    return "bg-secondary";
  }
  
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  }
  
  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
  
  // in case you want manual refresh later
  window.loadBooks = loadBooks;
  