import * as React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import KycStart from './pages/KycStart';
import KycReturn from './pages/KycReturn';
import AppHome from './pages/AppHome';
import KycGate from './components/KycGate';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/kyc/start" replace />} />
      <Route path="/kyc/start" element={<KycStart />} />
      <Route
        path="/kyc/return"
        element={
          <KycGate>
            <KycReturn />
          </KycGate>
        }
      />
      <Route
        path="/app"
        element={
          <KycGate>
            <AppHome />
          </KycGate>
        }
      />
      <Route path="*" element={<Navigate to="/kyc/start" replace />} />
    </Routes>
  );
}
