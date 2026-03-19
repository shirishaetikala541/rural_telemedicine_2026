import React, { useState, useRef, useEffect } from 'react';

const VoiceTextField = ({ 
  label, 
  name, 
  value, 
  onChange, 
  type = "text", 
  placeholder, 
  required = false,
  minLength,
  multiline = false,
  rows = 3,
  options = [] 
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcriptData, setTranscriptData] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Propagate changes when transcriptData updates
  useEffect(() => {
    // Only fire onChange if we have new data
    if (transcriptData !== '') {
      const simulatedEvent = { target: { name, value: transcriptData } };
      onChange(simulatedEvent);
    }
  }, [transcriptData, name, onChange]);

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
      alert("Your browser does not support voice input. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true; 
    recognition.continuous = true; 
    recognitionRef.current = recognition;

    let finalTranscript = value || ''; 

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let currentFinal = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          currentFinal += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (currentFinal) {
        finalTranscript += (finalTranscript && currentFinal.trim() ? ' ' : '') + currentFinal.trim();
      }

      let activeSpoken = finalTranscript;
      if (interimTranscript) {
         activeSpoken += (activeSpoken && interimTranscript.trim() ? ' ' : '') + interimTranscript.trim();
      }

      const safeName = name ? name.toLowerCase() : '';
      const isEmail = type === 'email' || safeName.includes('email');
      const isPassword = type === 'password' || safeName.includes('password');
      const isPhone = type === 'tel' || safeName.includes('phone') || safeName.includes('mobile');

      let formattedSpoken = activeSpoken;

      // Magical UX Feature: Automatically trigger Login/Register buttons if the word is heard in ANY field
      const cleanLower = formattedSpoken.toLowerCase().trim();
      if (cleanLower.endsWith('login') || cleanLower.endsWith('register') || cleanLower.endsWith('submit')) {
         recognition.stop();
         
         // Remove the command word from the text field before saving it
         formattedSpoken = cleanLower.replace(/login$|register$|submit$/, '').trim();
         
         if (isEmail) {
           formattedSpoken = formattedSpoken.replace(/\bat\b|\s+at\s+/g, '@').replace(/\bdot\b|\s+dot\s+/g, '.').replace(/\s+/g, '');
         } else if (isPassword) {
           formattedSpoken = formattedSpoken.replace(/\s+/g, '');
         } else if (isPhone) {
           formattedSpoken = formattedSpoken.replace(/[^0-9+]/g, '');
         }

         const simulatedEvent = { target: { name, value: formattedSpoken } };
         onChange(simulatedEvent);

         // Click the nearest submit button
         setTimeout(() => {
           const form = document.querySelector('form');
           if (form) {
             const submitBtn = form.querySelector('button[type="submit"]');
             if (submitBtn) submitBtn.click();
           }
         }, 300);
         return;
      }

      // Normal Formatting
      if (isEmail) {
        formattedSpoken = formattedSpoken.toLowerCase().replace(/\bat\b|\s+at\s+/g, '@').replace(/\bdot\b|\s+dot\s+/g, '.').replace(/\s+/g, '');
      } else if (isPassword) {
        formattedSpoken = formattedSpoken.toLowerCase().replace(/\s+/g, '');
      } else if (isPhone) {
        formattedSpoken = formattedSpoken.replace(/\s+/g, '').replace(/[^0-9+]/g, '');
      } else if (options.length > 0) {
        const lowerSpoken = formattedSpoken.toLowerCase();
        const matchedOption = options.find(opt => 
          opt.label.toLowerCase().includes(lowerSpoken) || 
          opt.value.toLowerCase().includes(lowerSpoken)
        );
        if (matchedOption) formattedSpoken = matchedOption.value;
      }

      setTranscriptData(formattedSpoken); // Save to state instead of directly dispatching
    };

    recognition.onerror = (event) => {
      console.warn(`Speech error on ${name}:`, event.error);
      if (event.error === 'not-allowed') {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setTranscriptData(''); // Clear buffer on end
    };

    recognition.start();
  };

  const activeStyle = {
    border: isListening ? '2px solid #EF4444' : '1px solid var(--border)',
    boxShadow: isListening ? '0 0 8px rgba(239, 68, 68, 0.4)' : 'none',
    transition: 'all 0.3s ease'
  };

  return (
    <div className="form-group" style={{ position: 'relative', marginBottom: '1rem' }}>
      <label className="form-label" style={{ display: 'flex', alignItems: 'center' }}>
        {label}
        {required && <span style={{ color: 'red', marginLeft: '4px' }}>*</span>}
        <button 
          type="button" 
          onClick={startListening} 
          style={{ 
            background: isListening ? 'rgba(239, 68, 68, 0.1)' : 'none', 
            border: 'none', 
            cursor: 'pointer', 
            marginLeft: '0.5rem', 
            color: isListening ? '#EF4444' : 'var(--text-muted)', 
            fontSize: '1.2rem',
            padding: '4px 8px',
            opacity: isListening ? 1 : 0.7,
            borderRadius: '50%',
            transition: 'all 0.3s ease'
          }}
          title={isListening ? "Listening... click to stop" : `Dictate ${label}`}
        >
          {isListening ? '🛑' : '🎤'}
        </button>
      </label>
      
      {options.length > 0 ? (
        <select 
          name={name} 
          value={value} 
          onChange={onChange} 
          className="form-input" 
          required={required}
          style={activeStyle}
        >
          <option value="">Select an option</option>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : multiline ? (
        <textarea 
          name={name}
          className="form-input" 
          value={value} 
          onChange={onChange} 
          placeholder={placeholder}
          required={required}
          rows={rows}
          style={activeStyle}
        />
      ) : (
        <input 
          type={type} 
          name={name}
          className="form-input" 
          value={value} 
          onChange={onChange} 
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          style={{ ...activeStyle, paddingRight: '2.5rem' }}
        />
      )}
    </div>
  );
};

export default VoiceTextField;
