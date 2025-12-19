import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home'; // <--- Make sure this import exists!
import './assets/scss/main.scss';

function App() {
  // Hardcoded text strings for the starter app
  const text = {
    title: "DocuSign Integration",
    description: "Login to send an envelope.",
    loginButton: "Login using JWT",
    moreInfoButton: "Learn More"
  };
  
  // Dummy data for props required by the Login component
  const githubText = { githubLink: "#", githubButton: "GitHub" };
  const btsText = { title: "Behind the Scenes", description: "How this works..." };
  const footerText = { copy: "Powered by DocuSign" };

  return (
    <BrowserRouter>
      <Routes>
        {/* Default route: Show Login */}
        <Route path="/" element={
            <Login 
              text={text} 
              githubText={githubText} 
              btsText={btsText} 
              footerText={footerText} 
            />
        } />

        {/* The route Login.js tries to navigate to */}
        <Route path="/index" element={<Home />} />
        
        {/* Catch-all: Redirect to Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;