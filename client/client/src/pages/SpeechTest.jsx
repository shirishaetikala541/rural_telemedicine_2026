import React, { useState } from 'react';
const SpeechTest = () => {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setError('Browser does not support SpeechRecognition');
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setError('');
        console.log("Speech recognition started");
      };

      recognition.onresult = (event) => {
        console.log("Speech result:", event.results);
        setText(event.results[0][0].transcript);
      };

      recognition.onspeechend = () => {
        console.log("Speech ended");
        recognition.stop();
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setError(`Error: ${event.error}`);
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error("Test error", err);
      setError(`Caught Error: ${err.message}`);
    }
  };

  return (
    <div style={{ padding: '2rem', background: 'white' }}>
      <h2>Web Speech API Test</h2>
      <button onClick={startListening} style={{ padding: '1rem', background: isListening ? 'red' : 'blue', color: 'white' }}>
        {isListening ? 'Listening...' : 'Start Listening'}
      </button>
      <div style={{ marginTop: '1rem', padding: '1rem', border: '1px solid black' }}>
        <strong>Output:</strong> {text}
      </div>
      {error && <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>}
    </div>
  );
};
export default SpeechTest;
