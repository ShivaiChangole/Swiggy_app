const fs = require('fs');
const path = require('path');

async function extractTextFromPDF(filePath) {
  // pdfjs-dist is an ES module, so we use dynamic import
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

  const data = new Uint8Array(fs.readFileSync(filePath));

  const doc = await pdfjsLib.getDocument({ data }).promise;

  console.log(`Total pages: ${doc.numPages}`);

  let fullText = '';

  // Extract text from each page
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const textContent = await page.getTextContent();

    const pageText = textContent.items
      .map(item => item.str)
      .join(' ');

    fullText += pageText + '\n';

    // Show progress for large PDFs
    if (i % 10 === 0) {
      console.log(`Processed page ${i}/${doc.numPages}`);
    }
  }

  // Clean up the text
  fullText = fullText
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n');

  console.log(`Extracted ${fullText.length} characters from PDF`);

  return fullText;
}

module.exports = { extractTextFromPDF };