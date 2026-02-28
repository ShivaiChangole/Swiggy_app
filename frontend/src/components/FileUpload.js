import React, { useState } from 'react';

function FileUpload({ onUploadSuccess, isDocumentLoaded, uploadStats }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please select a valid PDF file');
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError('');
    setProgress('Uploading PDF and processing... This may take 1-2 minutes.');

    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setProgress('');
      onUploadSuccess(data.stats);
    } catch (err) {
      setError(err.message);
      setProgress('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-section">
      <div className="upload-card">
        <h2>📄 Upload Annual Report</h2>

        {!isDocumentLoaded ? (
          <>
            <div className="file-input-wrapper">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                id="pdf-input"
                disabled={uploading}
              />
              <label htmlFor="pdf-input" className="file-label">
                {file ? file.name : 'Choose PDF file...'}
              </label>
            </div>

            {file && (
              <p className="file-info">
                📁 {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="upload-btn"
            >
              {uploading ? '⏳ Processing...' : '🚀 Upload & Process'}
            </button>

            {progress && <p className="progress-text">{progress}</p>}
            {error && <p className="error-text">❌ {error}</p>}
          </>
        ) : (
          <div className="upload-success">
            <p>✅ Document loaded successfully!</p>
            <div className="stats">
              <span>📄 {uploadStats?.fileName}</span>
              <span>📦 {uploadStats?.totalChunks} chunks created</span>
              <span>📝 {uploadStats?.totalCharacters?.toLocaleString()} characters</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileUpload;