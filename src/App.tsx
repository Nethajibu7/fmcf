import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import SignIn from "./pages/SignIn";
import Onboarding from "./pages/Onboarding";
import RoleSelection from "./pages/RoleSelection";
import Questionnaire from "./pages/Questionnaire";
import Dashboard from "./pages/Dashboard";
import FounderDashboard from "./pages/FounderDashboard";
import CoFounderDashboard from "./pages/CoFounderDashboard";
import { MobileFounderDashboard } from "./pages/MobileFounderDashboard";
import CoFounderVentures from "./pages/CoFounderVentures";
import CoFounderViewVentures from "./pages/CoFounderViewVentures";
import CoFounderConnections from "./pages/CoFounderConnections";
import InvestorDashboard from "./pages/InvestorDashboard";
import Ventures from "./pages/Ventures";
import VenturesDashboard from "./pages/VenturesDashboard";
import VentureDetail from "./pages/VentureDetail";
import ViewVenture from "./pages/ViewVenture";

import Connections from "./pages/Connections";
import ProfileDetail from "./pages/ProfileDetail";
import ProfileSettings from "./pages/ProfileSettings";
import CofounderProfileSettings from "./pages/CofounderProfileSettings";
import Subscription from "./pages/Subscription";
import NotFound from "./pages/NotFound";
import AddRole from "./pages/AddRole";
import ResetPassword from "./pages/ResetPassword";
import RoleSelectionQuestionnaire from "./pages/RoleSelectionQuestionnaire";
import DynamicQuestionnaire from "./pages/DynamicQuestionnaire";
import CoFounderQuestionnaire from "./pages/CoFounderQuestionnaire";
import InvestorQuestionnaire from "./pages/InvestorQuestionnaire";
import SidebarDemo from "./pages/SidebarDemo";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/sidebar-demo" element={<SidebarDemo />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route 
              path="/onboarding" 
              element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/role-selection" 
              element={
                <ProtectedRoute>
                  <RoleSelection />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/add-role" 
              element={
                <ProtectedRoute>
                  <AddRole />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/questionnaire" 
              element={
                <ProtectedRoute>
                  <Questionnaire />
                </ProtectedRoute>
              } 
            />
            <Route path="/mobile-founder" element={<MobileFounderDashboard />} />
            <Route 
              path="/cofounder-questionnaire" 
              element={
                <ProtectedRoute>
                  <CoFounderQuestionnaire />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/investor-questionnaire" 
              element={
                <ProtectedRoute>
                  <InvestorQuestionnaire />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/role-selection-questionnaire" 
              element={
                <ProtectedRoute>
                  <RoleSelectionQuestionnaire />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/:role/questionnaire" 
              element={
                <ProtectedRoute>
                  <DynamicQuestionnaire />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Founder Routes */}
            <Route 
              path="/founder/dashboard" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="founder">
                    <FounderDashboard />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/founder/ventures" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="founder">
                    <Ventures />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/founder/connections" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="founder">
                    <Connections />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/founder/subscription" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="founder">
                    <Subscription />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />

            {/* Co-Founder Routes */}
            <Route 
              path="/cofounder/dashboard" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="cofounder">
                    <CoFounderDashboard />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cofounder/ventures" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="cofounder">
                    <CoFounderVentures />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cofounder-view-ventures/:id" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="cofounder">
                    <CoFounderViewVentures />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cofounder/connection" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="cofounder">
                    <CoFounderConnections />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cofounder/settings/profile" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="cofounder">
                    <CofounderProfileSettings />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/cofounder/subscription" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="cofounder">
                    <Subscription />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />

            {/* Investor Routes */}
            <Route 
              path="/investor/dashboard" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="investor">
                    <InvestorDashboard />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/investor/ventures" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="investor">
                    <Ventures />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/investor/connections" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="investor">
                    <Connections />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/investor/subscription" 
              element={
                <ProtectedRoute>
                  <RoleProtectedRoute requiredRole="investor">
                    <Subscription />
                  </RoleProtectedRoute>
                </ProtectedRoute>
              } 
            />

            {/* Legacy Routes (keep for backward compatibility) */}
            <Route 
              path="/dashboard/ventures" 
              element={
                <ProtectedRoute>
                  <VenturesDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/dashboard/ventures/:id" 
              element={
                <ProtectedRoute>
                  <ViewVenture />
                </ProtectedRoute>
              } 
            />
            {/* New slug-based routes */}
            <Route 
              path="/ventures" 
              element={
                <ProtectedRoute>
                  <Ventures />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/ventures/:id" 
              element={
                <ProtectedRoute>
                  <VentureDetail />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/connections" 
              element={
                <ProtectedRoute>
                  <Connections />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile/:userId" 
              element={
                <ProtectedRoute>
                  <ProfileDetail />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/settings/profile" 
              element={
                <ProtectedRoute>
                  <ProfileSettings />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/subscription" 
              element={
                <ProtectedRoute>
                  <Subscription />
                </ProtectedRoute>
              } 
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
