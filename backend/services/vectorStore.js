// Our "database" - just a JavaScript array
let documents = [];

function addDocuments(chunks, embeddings) {
  // Clear previous documents (for simplicity, one PDF at a time)
  documents = [];

  for (let i = 0; i < chunks.length; i++) {
    documents.push({
      id: i,
      text: chunks[i],
      embedding: embeddings[i]
    });
  }

  console.log(`Stored ${documents.length} documents in vector store`);
}

// Calculate how similar two vectors are (cosine similarity)
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) return 0;

  return dotProduct / (normA * normB);
}

// Search for the most relevant chunks
function search(queryEmbedding, topK = 5) {
  if (documents.length === 0) {
    return [];
  }

  // Calculate similarity of query with every stored chunk
  const results = documents.map(doc => ({
    text: doc.text,
    score: cosineSimilarity(queryEmbedding, doc.embedding)
  }));

  // Sort by highest similarity first
  results.sort((a, b) => b.score - a.score);

  // Return top K results
  return results.slice(0, topK);
}

function getDocumentCount() {
  return documents.length;
}

module.exports = { addDocuments, search, getDocumentCount };