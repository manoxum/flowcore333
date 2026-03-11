// filename: src/App.tsx
"use client";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ApolloProvider } from "@apollo/client";
import { client } from "./lib/apollo-client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Workspaces from "./pages/Workspaces";
import Roles from "./pages/Roles";
import Users from "./pages/Users";
import Utentes from "./pages/Utentes";
import UtenteDetails from "./pages/UtenteDetails";
import Flows from "./pages/Flows";
import FlowEditor from "./pages/FlowEditor";
import Processes from "./pages/Processes";
import ProcessDetails from "./pages/ProcessDetails";
import Tasks from "./pages/Tasks";
import UtentePortal from "./pages/UtentePortal";
import ServiceCatalog from "./pages/ServiceCatalog";
import Profile from "./pages/Profile";
import AISettings from "./pages/AISettings";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import React, { useEffect } from 'react';
import { useAuthStore } from './store/authStore';

const App = () => {
  const setAuth = useAuthStore(state => state.setAuth);

  useEffect(() => {
    const refreshSession = async () => {
      try {
        const response = await fetch('/api/auth/refresh', { method: 'POST' });
        if (response.ok) {
          const data = await response.json();
          setAuth(data.access, data.user);
          const ttl = data.policy?.TTL || data.policy?.access_ttl || 3600;
          setTimeout(refreshSession, ttl * 0.8 * 1000);
        }
      } catch (error) {
        console.error("Falha ao renovar sessão", error);
      }
    };
    refreshSession();
  }, [setAuth]);

  return (
    <ApolloProvider client={client}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute allowedTypes={[1, 2]}><Index /></ProtectedRoute>} />
            <Route path="/tasks" element={<ProtectedRoute allowedTypes={[1, 2]}><Tasks /></ProtectedRoute>} />
            <Route path="/workspaces" element={<ProtectedRoute allowedTypes={[1, 2]}><Workspaces /></ProtectedRoute>} />
            <Route path="/roles" element={<ProtectedRoute allowedTypes={[1, 2]}><Roles /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute allowedTypes={[1, 2]}><Users /></ProtectedRoute>} />
            <Route path="/utentes" element={<ProtectedRoute allowedTypes={[1, 2]}><Utentes /></ProtectedRoute>} />
            <Route path="/utentes/:id" element={<ProtectedRoute allowedTypes={[1, 2]}><UtenteDetails /></ProtectedRoute>} />
            <Route path="/flows" element={<ProtectedRoute allowedTypes={[1, 2]}><Flows /></ProtectedRoute>} />
            <Route path="/flows/new" element={<ProtectedRoute allowedTypes={[1, 2]}><FlowEditor /></ProtectedRoute>} />
            <Route path="/flows/edit/:id" element={<ProtectedRoute allowedTypes={[1, 2]}><FlowEditor /></ProtectedRoute>} />
            <Route path="/processes" element={<ProtectedRoute allowedTypes={[1, 2]}><Processes /></ProtectedRoute>} />
            <Route path="/processes/:id" element={<ProtectedRoute allowedTypes={[1, 2]}><ProcessDetails /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/ai-settings" element={<ProtectedRoute allowedTypes={[1]}><AISettings /></ProtectedRoute>} />
            <Route path="/portal" element={<ProtectedRoute allowedTypes={[3]}><UtentePortal /></ProtectedRoute>} />
            <Route path="/portal/services" element={<ProtectedRoute allowedTypes={[3]}><ServiceCatalog /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ApolloProvider>
  );
};

export default App;