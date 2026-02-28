const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import our services
const { extractTextFromPDF } = require('./services/pdfService');
const { chunkText } = require('./services/chunker');
const { getEmbedding, getEmbeddings } = require('./services/embeddingService');
const { addDocuments, search, getDocumentCount } = require('./services/vectorStore');
const { generateAnswer } = require('./services/llmService');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Configure file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max
});

// ==================== ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    documentsLoaded: getDocumentCount()
  });
});

// Upload and process PDF
app.post('/api/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    console.log('\n========== PROCESSING PDF ==========');
    console.log(`File: ${req.file.originalname}`);

    // Step 1: Extract text from PDF
    console.log('\nStep 1: Extracting text...');
    const text = await extractTextFromPDF(req.file.path);

    if (!text || text.length < 100) {
      return res.status(400).json({
        error: 'Could not extract enough text from the PDF. Make sure it is not a scanned document.'
      });
    }

    // Step 2: Split text into chunks
    console.log('\nStep 2: Chunking text...');
    const chunks = chunkText(text, 500, 100);

    // Step 3: Generate embeddings for each chunk
    console.log('\nStep 3: Generating embeddings (this may take a while)...');
    const embeddings = await getEmbeddings(chunks);

    // Step 4: Store in vector store
    console.log('\nStep 4: Storing in vector store...');
    addDocuments(chunks, embeddings);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    console.log('\n========== PROCESSING COMPLETE ==========\n');

    res.json({
      success: true,
      message: `PDF processed successfully! Created ${chunks.length} searchable chunks.`,
      stats: {
        totalCharacters: text.length,
        totalChunks: chunks.length,
        fileName: req.file.originalname
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Ask a question
app.post('/api/ask', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide a question' });
    }

    if (getDocumentCount() === 0) {
      return res.status(400).json({ error: 'No document uploaded yet. Please upload a PDF first.' });
    }

    console.log(`\nQuestion: "${question}"`);

    // Step 1: Convert question to embedding
    console.log('Step 1: Generating question embedding...');
    const queryEmbedding = await getEmbedding(question);

    // Step 2: Find relevant chunks
    console.log('Step 2: Searching for relevant chunks...');
    const relevantChunks = search(queryEmbedding, 5);

    console.log(`Found ${relevantChunks.length} relevant chunks`);
    console.log(`Top chunk similarity: ${(relevantChunks[0]?.score * 100).toFixed(1)}%`);

    // Step 3: Generate answer using Gemini
    console.log('Step 3: Generating answer...');
    const answer = await generateAnswer(question, relevantChunks);

    console.log('Answer generated successfully!\n');

    res.json({
      answer: answer,
      sources: relevantChunks.map((chunk, index) => ({
        id: index + 1,
        text: chunk.text.substring(0, 200) + (chunk.text.length > 200 ? '...' : ''),
        relevanceScore: (chunk.score * 100).toFixed(1) + '%'
      }))
    });
  } catch (error) {
    console.error('Ask error:', error);
    res.status(500).json({ error: error.message });
  }
});
require('dotenv').config();


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 RAG Server running on http://localhost:${PORT}`);
  console.log(`📋 Endpoints:`);
  console.log(`   GET  /api/health  - Check server status`);
  console.log(`   POST /api/upload  - Upload PDF`);
  console.log(`   POST /api/ask     - Ask a question\n`);
});