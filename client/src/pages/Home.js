import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Home() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSendAgreement = async () => {
    setLoading(true);
    setMessage('');

    try {
      // Calls the backend API to send the envelope
      const response = await axios.post('/api/sendAgreement');
      
      if (response.status === 200) {
        setMessage(`Success! Envelope ID: ${response.data.envelopeId}`);
      }
    } catch (error) {
      console.error(error);
      if (error.response && error.response.status === 401) {
        setMessage("Session expired. Please log in again.");
        setTimeout(() => navigate('/'), 2000);
      } else {
        setMessage("Error sending agreement. Check console for details.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: "50px", textAlign: "center" }}>
      <h1>Welcome</h1>
      <h3 style={{ color: "green" }}>You are logged in!</h3>
      
      <div style={{ marginTop: "40px", padding: "20px", border: "1px solid #ddd", borderRadius: "8px" }}>
        <p>Ready to test the integration?</p>
        <button 
          onClick={handleSendAgreement}
          disabled={loading}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            backgroundColor: "#000",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? "Creating..." : "Create Agreement"}
        </button>
      </div>

      {message && (
        <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f0f0f0" }}>
          <strong>{message}</strong>
        </div>
      )}
    </div>
  );
}

export default Home;