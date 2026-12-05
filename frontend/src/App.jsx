
import React from 'react';


import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import ExploreServices from "./pages/ExploreServices";
import ServiceProviders from "./pages/ServiceProviders";
import HowItWorks from "./pages/HowItWorks";
import BecomeProvider from './pages/BecomeProvider';
import ProviderDetails from "./pages/ProviderDetails";
import Join from './pages/Join';
import Login from './pages/Login';
import ConsumerRegister from './pages/ConsumerRegister';

import './App.css';

function App() {
  return (
    <Routes>

      <Route path="/"
       element={<Home />}
      />

      <Route
       path="/services"
       element={<ExploreServices />}
      />

      <Route
        path="/service-providers"
        element={<ServiceProviders />}
       />

       <Route
        path="/providers/:id"
        element={<ProviderDetails />}
      />

      <Route
        path="/provider/register" 
        element={<BecomeProvider />} 
      />

      <Route path="/how-it-works" 
      element={<HowItWorks />}
      />
      <Route path="/login"
       element={<Login />} 
       />
      <Route path="/join" 
      element={<Join />} 
      />
      <Route
       path="/consumer/register"
       element={<ConsumerRegister />}
     />

    </Routes>
  );
}

export default App;
