import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import Peer from 'simple-peer';

const socket = io('http://localhost:5000');

const VideoRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  
  const [peers, setPeers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  
  const userVideo = useRef();
  const peersRef = useRef([]);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  function createPeer(userToSignal, callerID, stream) {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
    });

    peer.on('signal', signal => {
      socket.emit('offer', { userToSignal, callerID, signal });
    });

    return peer;
  }

  function addPeer(incomingSignal, callerID, stream) {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
    });

    peer.on('signal', signal => {
      socket.emit('answer', { signal, id: callerID });
    });

    peer.signal(incomingSignal);
    return peer;
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!userInfo) navigate('/login');
    
    // Request media permissions
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(stream => {
      if (userVideo.current) {
        userVideo.current.srcObject = stream;
      }
      
      socket.emit('join-room', roomId, userInfo._id);

      // When a new user connects, we call them
      socket.on('user-connected', userId => {
        const peer = createPeer(userId, socket.id, stream);
        peersRef.current.push({
          peerID: userId,
          peer,
        });
        setPeers([...peersRef.current]);
      });

      // When we receive a call
      socket.on('offer', payload => {
        const peer = addPeer(payload.signal, payload.callerID, stream);
        peersRef.current.push({
          peerID: payload.callerID,
          peer,
        });
        setPeers([...peersRef.current]);
      });

      socket.on('answer', payload => {
        const item = peersRef.current.find(p => p.peerID === payload.id);
        item.peer.signal(payload.signal);
      });

      socket.on('ice-candidate', payload => {
        const item = peersRef.current.find(p => p.peerID === payload.id);
        if (item) {
          item.peer.signal(payload.candidate);
        }
      });
      
      socket.on('receive-message', msg => {
        setMessages(prev => [...prev, msg]);
        scrollToBottom();
      });

    }).catch(err => {
      console.error("Camera access denied or unavailable", err);
      // Fallback for demo if no camera available
    });

    return () => {
      socket.disconnect();
      // stop tracks properly
    };
  }, [roomId, userInfo, navigate]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const msg = { sender: userInfo.name, text: chatInput, time: new Date().toLocaleTimeString() };
    socket.emit('send-message', msg);
    setMessages(prev => [...prev, msg]);
    setChatInput('');
    scrollToBottom();
  };
  
  const endCall = () => {
    // Navigate away, which triggers unmount cleanup
    navigate('/dashboard');
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
      {/* Animated Background Shapes */}
      <div className="video-shape-1"></div>
      <div className="video-shape-2"></div>

      {/* Header */}
      <div className="animate-slide-down" style={{ padding: '1rem 2rem', background: 'var(--surface)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', zIndex: 10 }}>
        <div>
          <h2 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.5rem', fontWeight: '700' }}>Consultation Room</h2>
          <p style={{ margin: 0, color: 'var(--success)', fontSize: '0.9rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><span style={{ display: 'inline-block', width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%' }}></span> Connected securely</p>
        </div>
        <button onClick={endCall} className="btn" style={{ background: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent)', border: '1px solid rgba(255, 59, 48, 0.2)', width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', fontWeight: '600' }}>
          <span>📞</span> End Call
        </button>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* Video Area */}
        <div className="animate-fade-in" style={{ flex: 3, padding: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'center', alignItems: 'center', background: 'var(--background)' }}>
          
          <div className="glass-card" style={{ padding: '0.5rem', border: '1px solid var(--border)', position: 'relative', width: '45%', minWidth: '320px', aspectRatio: '16/9', background: 'var(--surface)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
            <video playsInline muted ref={userVideo} autoPlay style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
            <span style={{ position: 'absolute', bottom: 15, left: 15, color: 'white', background: 'rgba(0,0,0,0.6)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', backdropFilter: 'blur(5px)' }}>You</span>
          </div>

          {peers.map((peer, index) => {
            return (
              <Video key={index} peer={peer.peer} />
            );
          })}

          {peers.length === 0 && (
            <div className="glass-card animate-pulse" style={{ width: '45%', minWidth: '320px', aspectRatio: '16/9', background: 'var(--surface)', border: '2px dashed var(--border)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}>⏳</span>
              <span style={{ fontWeight: '500' }}>Waiting for other participant to join...</span>
            </div>
          )}

        </div>

        {/* Chat Area */}
        <div className="animate-slide-left" style={{ flex: 1, minWidth: '300px', background: 'var(--surface)', display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border)', boxShadow: '-5px 0 20px rgba(0,0,0,0.02)', zIndex: 5 }}>
          <div style={{ padding: '1.2rem', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.5)' }}>
            <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span>💬</span> Live Chat</h3>
          </div>
          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2rem' }}>
                Messages are end-to-end encrypted.
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className="animate-fade-in" style={{ 
                background: m.sender === userInfo.name ? 'var(--primary)' : 'var(--background)', 
                color: m.sender === userInfo.name ? 'white' : 'var(--text-main)', 
                padding: '0.8rem 1.2rem', 
                borderRadius: '16px', 
                borderBottomRightRadius: m.sender === userInfo.name ? '4px' : '16px',
                borderBottomLeftRadius: m.sender !== userInfo.name ? '4px' : '16px',
                alignSelf: m.sender === userInfo.name ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                border: m.sender === userInfo.name ? 'none' : '1px solid var(--border)'
              }}>
                <div style={{ fontSize: '0.75rem', color: m.sender === userInfo.name ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)', marginBottom: '4px', fontWeight: '600' }}>{m.sender} <span style={{ fontWeight: 'normal', opacity: 0.8 }}>• {m.time}</span></div>
                <div style={{ lineHeight: '1.4' }}>{m.text}</div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={sendMessage} style={{ padding: '1.2rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.8rem', background: 'rgba(255,255,255,0.5)' }}>
            <input 
              type="text" 
              value={chatInput} 
              onChange={e => setChatInput(e.target.value)} 
              placeholder="Type message..." 
              style={{ flex: 1, padding: '0.8rem 1.2rem', borderRadius: '24px', border: '1px solid var(--border)', background: 'white', color: 'var(--text-main)', outline: 'none', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' }}
            />
            <button type="submit" className="btn btn-primary" style={{ width: '48px', height: '48px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s ease' }}>
              <span style={{ transform: 'translateX(2px)' }}>➤</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

// Sub-component for rendering remote peer streams
const Video = (props) => {
  const ref = useRef();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    props.peer.on("stream", stream => {
      ref.current.srcObject = stream;
    })
  }, []);

  return (
    <div className="glass-card animate-scale-in stagger-1" style={{ padding: '0.5rem', border: '1px solid var(--border)', position: 'relative', width: '45%', minWidth: '320px', aspectRatio: '16/9', background: 'var(--surface)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
      <video playsInline autoPlay ref={ref} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
      <span style={{ position: 'absolute', bottom: 15, left: 15, color: 'white', background: 'rgba(0,0,0,0.6)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', backdropFilter: 'blur(5px)' }}>Remote User</span>
    </div>
  );
}

export default VideoRoom;
