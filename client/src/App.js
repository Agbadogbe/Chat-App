import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import Chat from './Chat';
import { getSession } from './session';
import './App.css';

const Prive = ({ children }) => (getSession() ? children : <Navigate replace to="/login" />);

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate replace to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<Prive><Chat /></Prive>} />
      </Routes>
    </Router>
  );
}

export default App;
