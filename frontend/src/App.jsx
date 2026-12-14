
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

import ProtectedRoute from "./components/ProtectedRoute";

import ConsumerDashboard from "./pages/ConsumerDashboard";
import ConsumerReviews from "./pages/ConsumerReviews";
import ConsumerProfile from "./pages/ConsumerProfile";
import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderRequests from "./pages/ProviderRequests";
import ProviderBusiness from "./pages/ProviderBusiness";
import ProviderServices from "./pages/ProviderServices";
import ProviderReviews from "./pages/ProviderReviews";
import ProviderSettings from "./pages/ProviderSettings";
import ProviderSubscription from "./pages/ProviderSubscription";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminProviders from "./pages/AdminProviders";
import AdminSettings from "./pages/AdminSettings";
import AdminSubscriptions from "./pages/AdminSubscriptions";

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

     {/* ADMIN DASHBOARD */}

<Route
  path="/admin-dashboard"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>

{/* ADMIN USER MANAGEMENT */}

<Route
  path="/admin-dashboard/users"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsers />
    </ProtectedRoute>
  }
/>

{/* ADMIN SERVICE PROVIDERS */}

<Route
  path="/admin-dashboard/providers"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminProviders />
    </ProtectedRoute>
  }
/>

{/* ADMIN SUBSCRIPTION MANAGEMENT */}

<Route
  path="/admin-dashboard/subscriptions"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminSubscriptions />
    </ProtectedRoute>
  }
/>

{/* ADMIN SETTINGS */}

<Route
  path="/admin-dashboard/settings"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminSettings />
    </ProtectedRoute>
  }
/>

   <Route
     path="/provider-dashboard"
     element={<ProviderDashboard />}
   />
   <Route
      path="/provider-dashboard/business"
     element={<ProviderBusiness />}
   />

   <Route
  path="/provider-dashboard/services"
  element={
    <ProtectedRoute allowedRoles={["provider"]}>
      <ProviderServices />
    </ProtectedRoute>
  }
/>

<Route
  path="/provider-dashboard/settings"
  element={
    <ProtectedRoute allowedRoles={["provider"]}>
      <ProviderSettings />
    </ProtectedRoute>
  }
/>

<Route
  path="/provider-dashboard/reviews"
  element={
    <ProtectedRoute allowedRoles={["provider"]}>
      <ProviderReviews />
    </ProtectedRoute>
  }
/>

{/* PROVIDER SUBSCRIPTION MANAGEMENT */}

<Route
  path="/provider-dashboard/subscriptions"
  element={
    <ProtectedRoute allowedRoles={["provider"]}>
      <ProviderSubscription />
    </ProtectedRoute>
  }
/>

  <Route
    path="/consumer-dashboard"
    element={<ConsumerDashboard />}
  />
  
  <Route
  path="/consumer-dashboard/reviews"
  element={
    <ProtectedRoute allowedRoles={["consumer"]}>
      <ConsumerReviews />
    </ProtectedRoute>
  }
 />

{/* PROVIDER CUSTOMER REQUESTS */}

<Route
  path="/provider-dashboard/requests"
  element={
    <ProtectedRoute allowedRoles={["provider"]}>
      <ProviderRequests />
    </ProtectedRoute>
  }
/>
 <Route
  path="/consumer-dashboard/profile"
  element={
    <ProtectedRoute allowedRoles={["consumer"]}>
      <ConsumerProfile />
    </ProtectedRoute>
  }
 />


    </Routes>
  );
}

export default App;
