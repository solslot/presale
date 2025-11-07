import * as React from 'react';
import { createVerificationSession } from '../api/kyc';

export default function KycStart() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function start() {
    try {
      setLoading(true);
      setError(null);

      // Compute the return URL for your current environment.
      // Make sure this URL is whitelisted on the KYC server.
      const returnUrl = `${window.location.origin}/kyc/return`;

      const resp = await createVerificationSession(returnUrl);
      const sessionId = resp.session_id;
      const redirectUrl = resp.url || resp.verification_url || resp.redirect_url;

      if (!sessionId) {
        throw new Error('No session_id returned from /create-verification-session');
      }

      // Persist the session id to recover it on the return page
      localStorage.setItem('kycSessionId', sessionId);

      if (!redirectUrl) {
        throw new Error(
          'No verification URL returned. The backend should include a URL to redirect the user.'
        );
      }

      // Redirect to the hosted verification flow
      window.location.href = redirectUrl;
    } catch (e: any) {
      setError(e?.message || 'Failed to start verification');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '6rem auto', textAlign: 'center' }}>
      <h1>Identity Verification Required</h1>
      <p>You must complete KYC before accessing the app.</p>

      <button onClick={start} disabled={loading} style={{ padding: '0.6rem 1rem' }}>
        {loading ? 'Starting…' : 'Start verification'}
      </button>

      {error && (
        <p style={{ color: 'red', marginTop: 12 }}>
          {error}
        </p>
      )}
    </div>
  );
}
