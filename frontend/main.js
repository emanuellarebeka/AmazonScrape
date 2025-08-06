document.getElementById("scrapeBtn").addEventListener("click", async () => {
  const keyword = document.getElementById("keyword").value.trim();
  const resultsDiv = document.getElementById("results");

  if (!keyword) {
    alert("Please enter a keyword.");
    return;
  }

  resultsDiv.innerHTML = "<p>Loading...</p>";

  try {
    const response = await fetch(`/api/scrape?keyword=${encodeURIComponent(keyword)}`);
    if (!response.ok) throw new Error("Failed to fetch products");

    const data = await response.json();
    if (data.error) throw new Error(data.error);

    if (data.products.length === 0) {
      resultsDiv.innerHTML = "<p>No products found.</p>";
      return;
    }

    resultsDiv.innerHTML = `
      <p><strong>${data.count}</strong> products found for "<em>${data.keyword}</em>":</p>
    `;

    resultsDiv.innerHTML += data.products
      .map(
        (p) => `
        <div class="product">
          <img src="${p.image}" alt="Product Image" />
          <div class="info">
            <strong>${p.title}</strong><br/>
            ⭐ ${p.rating}<br/>
            ${p.reviews} reviews
          </div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    resultsDiv.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
  }
});
