import React, { useState, useRef, useEffect } from 'react';

const VoiceButton = ({ 
  text, 
  onClick, 
  isLoading = false, 
  className = "btn btn-primary", 
  style = {}, 
  expectedKeyword = 'submit' 
}) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const submitBtnRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const startListening = async (e) => {
    if (e) e.preventDefault(); 

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      alert("Microphone access denied. Please allow it in the browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true; 
    recognition.continuous = true; 
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      
      const cleanKeyword = transcript.toLowerCase().replace(/[^a-z]/g, '');

      if (
        cleanKeyword.includes(expectedKeyword.toLowerCase().replace(/[^a-z]/g, '')) || 
        cleanKeyword.includes('submit') || 
        cleanKeyword.includes('login') || 
        cleanKeyword.includes('register')
      ) {
        recognition.stop();
        if (onClick) {
          onClick();
        } else if (submitBtnRef.current) {
          submitBtnRef.current.click();
        }
      }
    };

    recognition.onerror = (event) => {
      console.warn("Speech error", event.error);
      if (event.error === 'not-allowed') setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: style.width || '100%' }}>
      <button 
        ref={submitBtnRef}
        type="submit" 
        onClick={onClick} 
        disabled={isLoading} 
        className={className} 
        style={{ ...style, flex: 1, width: 'auto' }}
      >
        {text}
      </button>
      <button
        type="button"
        onClick={startListening}
        disabled={isLoading}
        style={{
          background: isListening ? 'rgba(239, 68, 68, 0.1)' : 'var(--surface)',
          border: `2px solid ${isListening ? '#EF4444' : 'var(--primary)'}`,
          boxShadow: isListening ? '0 0 8px rgba(239, 68, 68, 0.5)' : 'none',
          borderRadius: '8px',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          color: isListening ? '#EF4444' : 'var(--primary)',
          fontSize: '1.2rem',
          padding: '0 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          minHeight: '48px',
          transition: 'all 0.3s ease',
          opacity: isLoading ? 0.7 : 1
        }}
        title={`Click and say "${expectedKeyword}"`}
      >
        {isListening ? '🛑' : '🎤'}
      </button>
    </div>
  );
};

export default VoiceButton;
