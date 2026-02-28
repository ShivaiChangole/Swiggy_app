const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getEmbedding(text, opts = {}) {
  const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!API_KEY) {
    throw new Error('Embedding error: Missing API key (set GEMINI_API_KEY in backend/.env).');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${API_KEY}`;
  const maxRetries = opts.maxRetries ?? 5;
  const baseDelayMs = opts.baseDelayMs ?? 1500;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: {
          parts: [{ text: text }]
        }
      })
    });

    if (response.ok) {
      const data = await response.json();
      return data.embedding.values;
    }

    let errBody;
    try {
      errBody = await response.json();
    } catch {
      errBody = {};
    }
    const message = errBody.error?.message || `HTTP ${response.status}`;
    const isRateLimit = response.status === 429 ||
      /quota|rate limit|retry/i.test(message);

    if (isRateLimit && attempt < maxRetries) {
      const delay = baseDelayMs * Math.pow(2, attempt);
      console.log(`Rate limited. Retrying in ${Math.ceil(delay / 1000)}s...`);
      await sleep(delay);
      continue;
    }

    throw new Error(`Embedding error: ${message}`);
  }
}

async function getEmbeddings(chunks) {
  const embeddings = [];
  for (let i = 0; i < chunks.length; i++) {
    console.log(`Generating embedding ${i + 1}/${chunks.length}...`);
    const embedding = await getEmbedding(chunks[i]);
    embeddings.push(embedding);
  }
  return embeddings;
}

module.exports = { getEmbedding, getEmbeddings };
