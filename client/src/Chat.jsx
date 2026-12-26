import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { API_URL, clearSession, getSession } from './session';
import './Chat.css';

function Chat() {
  const [session] = useState(getSession);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [room, setRoom] = useState('general');
  const [roomInput, setRoomInput] = useState('');
  const [availableRooms, setAvailableRooms] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const socket = io(API_URL, { auth: { token: session.token } });
    socketRef.current = socket;
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('available rooms', setAvailableRooms);
    socket.on('connect_error', (err) => {
      if (err.message === 'Connexion requise.') {
        clearSession();
        navigate('/login');
      }
    });
    return () => socket.close();
  }, [session, navigate]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!room || !connected) return undefined;

    let current = true;
    const add = (list) => setMessages((known) => {
      const ids = new Set(known.map((m) => m._id));
      return [...known, ...list.filter((m) => !ids.has(m._id))]
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    });
    const onMessage = (message) => message.room === room && add([message]);

    socket.on('chat message', onMessage);
    socket.emit('join room', room);
    fetch(`${API_URL}/messages/${encodeURIComponent(room)}`, {
      headers: { authorization: `Bearer ${session.token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((history) => current && add(history))
      .catch(() => {});

    return () => {
      current = false;
      socket.off('chat message', onMessage);
      socket.emit('leave room', room);
    };
  }, [room, connected, session]);

  const sendMessage = () => {
    if (input.trim() && connected) {
      socketRef.current.emit('chat message', { room, message: input });
      setInput('');
    }
  };

  const handleRoomChange = (newRoom) => {
    if (newRoom === room) return;
    setMessages([]);
    setRoom(newRoom);
  };

  const handleRoomCreate = () => {
    const name = roomInput.trim();
    if (name && connected) {
      socketRef.current.emit('create room', name);
      handleRoomChange(name);
      setRoomInput('');
    }
  };

  const logout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat Room: {room}</h2>
        <div>
          <select onChange={(e) => handleRoomChange(e.target.value)} value={room}>
            <option value="">Sélectionnez une room</option>
            {[...new Set([...availableRooms, room])].filter(Boolean).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <input 
            type="text" 
            value={roomInput} 
            onChange={(e) => setRoomInput(e.target.value)}
            maxLength={50}
            placeholder="New Room Name" 
          />
          <button onClick={handleRoomCreate}>Create Room</button>
        </div>
        <button onClick={() => handleRoomChange('')}>Quitter Room</button>
        <button onClick={logout}>Se déconnecter</button>
      </div>
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg._id} className={`message ${msg.userId === session.user.id ? 'message-sent' : 'message-received'}`}>
            <strong>{msg.username}</strong>
            <span className="message-content">{msg.message}</span>
            <span className="timestamp">{new Date(msg.timestamp).toLocaleTimeString()}</span>
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Write a message..."
          disabled={!room || !connected}
        />
        <button onClick={sendMessage} disabled={!room || !connected}>Send</button>
      </div>
    </div>
  );
}

export default Chat;
