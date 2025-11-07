import * as React from 'react';

export default function AppHome() {
  return (
    <div style={{ maxWidth: 720, margin: '4rem auto' }}>
      <h1>Welcome to the App</h1>
      <p>
        You’re seeing this because your KYC status is <strong>verified</strong>.
      </p>
      <button
        onClick={() => {
          localStorage.removeItem('kycVerified');
          window.location.href = '/kyc/start';
        }}
        style={{ padding: '0.6rem 1rem', marginTop: '1rem' }}
      >
        Reset KYC (dev)
      </button>
    </div>
  );
}
