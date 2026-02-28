require('dotenv').config();

async function testModels() {
  const API_KEY = process.env.GOOGLE_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.error) {
    console.log("❌ API Error:", data.error.message);
    return;
  }

  console.log("\n✅ Available EMBEDDING models:\n");
  data.models
    .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes("embedContent"))
    .forEach(m => console.log(`  → ${m.name}`));

  console.log("\n✅ Available GENERATION models:\n");
  data.models
    .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent"))
    .forEach(m => console.log(`  → ${m.name}`));
}

testModels();