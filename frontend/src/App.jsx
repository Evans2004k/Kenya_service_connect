
import React from 'react';

import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import HowItWorks from "./pages/HowItWorks";
import BecomeProvider from './pages/BecomeProvider';

import './App.css';

function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route
        path="/provider/register" element={<BecomeProvider />} />
      <Route path="/how-it-works" element={<HowItWorks />} />

    </Routes>
  );
}

export default App;
