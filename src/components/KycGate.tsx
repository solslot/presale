import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Client-side KYC gate
 *
 * Usage:
 *   <KycGate>
 *     <ProtectedApp />
 *   </KycGate>
 *
 * Behavior:
 * - If localStorage.kycVerified !== 'true', users are redirected to /kyc/start.
 * - The /kyc/return route is allowed to render so it can poll the verification status.
 * - Once verification is complete, set localStorage.kycVerified = 'true' to unlock the app.
 */
export default function KycGate({ children }: { children: React.ReactNode }) {
  const loc = useLocation();

  // SSR-safe read of localStorage, defaulting to not verified.
  const verified =
    typeof window !== 'undefined' &&
    typeof window.localStorage !== 'undefined' &&
    window.localStorage.getItem('kycVerified') === 'true';

  if (!verified) {
    // Allow the return page to run even if not yet verified
    if (loc.pathname.startsWith('/kyc/return')) {
      return <>{children}</>;
    }

    return <Navigate to="/kyc/start" replace />;
  }

  return <>{children}</>;
}
