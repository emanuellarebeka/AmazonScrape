import express from "express";
import puppeteer from "puppeteer";

const app = express();
const PORT = 3000;

// Endpoint de scraping
app.get("/api/scrape", async (req, res) => {
  const keyword = req.query.keyword;
  if (!keyword) return res.status(400).json({ error: "Keyword is required" });

  try {
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    await page.goto(`https://www.amazon.com/s?k=${encodeURIComponent(keyword)}`, {
      waitUntil: "networkidle2",
    });

    const products = await page.evaluate(() =>
      [...document.querySelectorAll("div[data-component-type='s-search-result']")].map((p) => ({
        title: p.querySelector("h2 a span")?.innerText || "No title",
        rating: p.querySelector("span.a-icon-alt")?.innerText || "No rating",
        reviews:
          p.querySelector("span[aria-label$='ratings'], span[aria-label$='rating']")?.innerText ||
          "0",
        image: p.querySelector("img.s-image")?.src || "No image",
      }))
    );

    await browser.close();
    res.json({ keyword, count: products.length, products });
  } catch (err) {
    console.error("Scraping failed:", err.message);
    res.status(500).json({ error: "Failed to scrape Amazon", details: err.message });
  }
});

app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
