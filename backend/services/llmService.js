const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function generateAnswer(question, relevantChunks) {
  // Validate API key when actually using it
  if (!apiKey || apiKey === 'YOUR_KEY_HERE') {
    throw new Error('GEMINI_API_KEY environment variable is missing or invalid. Please add a valid API key to your .env file.');
  }

const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  // Combine all relevant chunks into one context string
  const context = relevantChunks.map((chunk, index) => {
    return `[Source ${index + 1}]: ${chunk.text}`;
  }).join('\n\n');

  const prompt = `You are an AI assistant that answers questions about Swiggy's annual report. 
You must answer ONLY based on the context provided below. 
If the answer cannot be found in the context, say "I couldn't find this information in the uploaded report."
Be specific and include numbers/data when available.

CONTEXT FROM THE ANNUAL REPORT:
${context}

USER QUESTION: ${question}

ANSWER:`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const answer = response.text();

  return answer;
}

module.exports = { generateAnswer };
