import React, { useState } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import ChatInterface from './components/ChatInterface';

function App() {
  const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
  const [uploadStats, setUploadStats] = useState(null);

  const handleUploadSuccess = (stats) => {
    setIsDocumentLoaded(true);
    setUploadStats(stats);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📊 Swiggy Annual Report Q&A</h1>
        <p>Upload the annual report and ask any question about it</p>
      </header>

      <main className="app-main">
        <FileUpload
          onUploadSuccess={handleUploadSuccess}
          isDocumentLoaded={isDocumentLoaded}
          uploadStats={uploadStats}
        />

        {isDocumentLoaded && (
          <ChatInterface />
        )}
      </main>
    </div>
  );
}

export default App;