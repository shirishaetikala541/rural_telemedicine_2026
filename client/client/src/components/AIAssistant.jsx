import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ sender: 'ai', text: 'Hello! I am your AI Assistant. How can I help you today?', time: new Date().toLocaleTimeString([]) }]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const [isInitializingSpeech, setIsInitializingSpeech] = useState(false);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isTyping]);

  const toggleVoice = async () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    if (isInitializingSpeech) return;
    setIsInitializingSpeech(true);

    // Stop any existing instance
    if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      alert("Microphone permission denied or no microphone found. Please allow access in your browser.");
      setIsInitializingSpeech(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support the Web Speech API. Please try Chrome.");
      setIsInitializingSpeech(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsListening(true);
        setIsInitializingSpeech(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript); // auto send on voice finish
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        if (event.error === 'not-allowed') {
           alert("Microphone access was denied. Please allow microphone permissions in your browser settings.");
        }
        setIsListening(false);
        setIsInitializingSpeech(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setIsInitializingSpeech(false);
        recognitionRef.current = null;
      };

      recognition.start();
    } catch (err) {
      alert(`Error starting microphone: ${err.message}`);
      setIsInitializingSpeech(false);
    }
  };

  const handleSend = async (textToSend = input) => {
    if (!textToSend.trim()) return;
    
    const userMsg = { sender: 'user', text: textToSend, time: new Date().toLocaleTimeString([]) };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const { data } = await axios.post('http://localhost:5000/api/ai/check', { message: textToSend });
      const aiMsg = { sender: 'ai', text: data.reply || data.advice, time: new Date().toLocaleTimeString([]) };
      setMessages(prev => [...prev, aiMsg]);
      
      // Optional Web Speech utterance
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiMsg.text);
        window.speechSynthesis.speak(utterance);
      }

    } catch {
      setMessages(prev => [...prev, { sender: 'ai', text: 'Error connecting to AI service.', time: new Date().toLocaleTimeString([]) }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, background: '#4F46E5', color: 'white', borderRadius: '50%', width: '60px', height: '60px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}
        >
          💬
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', width: '350px', height: '500px', background: 'white', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', zIndex: 1000, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          
          <div style={{ background: '#4F46E5', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 'bold' }}>AI Health Assistant</div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}>✖</button>
          </div>

          <div style={{ flex: 1, padding: '15px', overflowY: 'auto', background: '#F3F4F6' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start', marginBottom: '15px' }}>
                <div style={{ background: msg.sender === 'user' ? '#4F46E5' : 'white', color: msg.sender === 'user' ? 'white' : '#1F2937', padding: '10px 15px', borderRadius: '18px', borderBottomRightRadius: msg.sender === 'user' ? '4px' : '18px', borderBottomLeftRadius: msg.sender === 'ai' ? '4px' : '18px', maxWidth: '85%', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                  {msg.text}
                </div>
                <div style={{ fontSize: '10px', color: '#6B7280', marginTop: '4px' }}>{msg.time}</div>
              </div>
            ))}
            {isTyping && (
              <div style={{ background: 'white', padding: '10px 15px', borderRadius: '18px', maxWidth: '50%', color: '#6B7280', fontStyle: 'italic' }}>
                Typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={{ padding: '15px', background: 'white', borderTop: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button 
              onClick={toggleVoice}
              style={{ background: isListening ? '#EF4444' : '#F3F4F6', color: isListening ? 'white' : '#4B5563', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.2s' }}
              title="Voice Input"
            >
              🎤
            </button>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid #D1D5DB', outline: 'none' }}
            />
            <button 
              onClick={() => handleSend()}
              style={{ background: '#4F46E5', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
