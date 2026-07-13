import React, { useState } from 'react';
function App() {
  const [url, setUrl] = useState('');
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [urlStatus, setUrlStatus] = useState('');
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loadingChat, setLoadingChat] = useState(false);
  // 1. Function to send Website URL to Backend
  const handleLoadUrl = async (e) => {
    e.preventDefault();
    if (!url) return alert('Please enter a URL!'); 
    setLoadingUrl(true);
    setUrlStatus('Loading website content...');
    try {
      const response = await fetch('http://127.0.0.1:5000/load-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url })
      });
      const data = await response.json();
      if (response.ok) {
        setUrlStatus('Website loaded successfully! You can ask questions now.');
      } else {
        setUrlStatus(`Error: ${data.error}`);
      }
    } catch (error) {
      setUrlStatus('Failed to connect to backend server!');
     } finally {
     setLoadingUrl(false);
   }
  };
  // 2. Function to send User Question to Chatbot
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const userMessage = { sender: 'user', text: question };
    setChatHistory((prev) => [...prev, userMessage]);
    setLoadingChat(true);
    const currentQuestion = question;
    setQuestion('');
    try {
      const response = await fetch('http://127.0.0.1:5000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion, url: url })
      });
      const data = await response.json();
      if (response.ok) {
        setChatHistory((prev) => [...prev, { sender: 'bot', text: data.reply }]);
      } else {
        setChatHistory((prev) => [...prev, { sender: 'bot', text: `Error: ${data.error}` }]);
      }
    } catch (error) {
      setChatHistory((prev) => [...prev, { sender: 'bot', text: 'Connection to server lost!' }]);
    } finally {
      setLoadingChat(false);
    }
  };
  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>URL RAG Chatbot</h2>
      
      {/* URL Input Section */}
      <form onSubmit={handleLoadUrl} style={{ marginBottom: '30px' }}>
        <input 
          type="url" 
          placeholder="Paste website URL here (e.g. https://example.com)" 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loadingUrl}
          style={{ width: '70%', padding: '10px', marginRight: '10px' }}
        />
        <button type="submit" disabled={loadingUrl} style={{ padding: '10px 20px', cursor: 'pointer' }}>
          {loadingUrl ? 'Loading...' : 'Load URL'}
        </button>
        <p style={{ fontSize: '14px', color: 'gray', marginTop: '5px' }}>{urlStatus}</p>
      </form>
      <hr />
      {/* Chat Window Section */}
      <div style={{ border: '1px solid #ccc', overflowY: 'auto', padding: '10px', marginBottom: '20px', background: '#f9f9f9', minHeight: '300px', maxHeight: '400px' }}>
        {chatHistory.map((msg, index) => (
          <div key={index} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '10px 0' }}>
            <span style={{ background: msg.sender === 'user' ? '#007bff' : '#e2e2e2', color: msg.sender === 'user' ? 'white' : 'black', padding: '8px 12px', borderRadius: '10px', display: 'inline-block', maxWidth: '80%' }}>
              {msg.text}
            </span>
          </div>
        ))}
        {loadingChat && <p style={{ color: 'gray', fontStyle: 'italic' }}>Gemini is thinking...</p>}
      </div>

      
      {/* Question Input Section */}
      <form onSubmit={handleSendMessage}>
        <input 
          type="text" 
          placeholder="Ask a question about the website content..." 
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          style={{ width: '80%', padding: '10px', marginRight: '10px' }}
        />
        <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer' }}>Send</button>
      </form>
    </div>
  );
}

export default App;