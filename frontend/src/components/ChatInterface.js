import React, { useState } from 'react';

function ChatInterface() {
  const [question, setQuestion] = useState('');
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);

  const sampleQuestions = [
    "What is Swiggy's total revenue?",
    "What are the key business segments?",
    "What is the company's net profit or loss?",
    "How many orders were delivered?",
    "What is the employee count?",
  ];

  const handleAsk = async (q) => {
    const questionToAsk = q || question;
    if (!questionToAsk.trim()) return;

    setLoading(true);
    setQuestion('');

    // Add question to conversations immediately
    const newConversation = {
      question: questionToAsk,
      answer: null,
      sources: [],
      loading: true,
    };

    setConversations(prev => [...prev, newConversation]);

    try {
      const response = await fetch('http://localhost:5000/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questionToAsk }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get answer');
      }

      // Update the last conversation with the answer
      setConversations(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          question: questionToAsk,
          answer: data.answer,
          sources: data.sources,
          loading: false,
        };
        return updated;
      });
    } catch (err) {
      setConversations(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          question: questionToAsk,
          answer: `Error: ${err.message}`,
          sources: [],
          loading: false,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleAsk();
    }
  };

  return (
    <div className="chat-section">
      <h2>💬 Ask Questions</h2>

      {/* Sample Questions */}
      {conversations.length === 0 && (
        <div className="sample-questions">
          <p>Try these questions:</p>
          <div className="sample-buttons">
            {sampleQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleAsk(q)}
                className="sample-btn"
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation History */}
      <div className="conversations">
        {conversations.map((conv, index) => (
          <div key={index} className="conversation">
            <div className="question-bubble">
              <span className="label">You:</span>
              <p>{conv.question}</p>
            </div>

            <div className="answer-bubble">
              <span className="label">AI:</span>
              {conv.loading ? (
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                  Thinking...
                </div>
              ) : (
                <>
                  <p className="answer-text">{conv.answer}</p>

                  {conv.sources.length > 0 && (
                    <details className="sources">
                      <summary>📚 View Sources ({conv.sources.length} chunks used)</summary>
                      <div className="sources-list">
                        {conv.sources.map((source, i) => (
                          <div key={i} className="source-item">
                            <span className="source-score">
                              Relevance: {source.relevanceScore}
                            </span>
                            <p>{source.text}</p>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="input-area">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask anything about the annual report..."
          disabled={loading}
          className="question-input"
        />
        <button
          onClick={() => handleAsk()}
          disabled={loading || !question.trim()}
          className="ask-btn"
        >
          {loading ? '⏳' : '📤'} Ask
        </button>
      </div>
    </div>
  );
}

export default ChatInterface;