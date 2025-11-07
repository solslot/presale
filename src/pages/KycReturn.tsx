import * as React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { checkVerificationStatus, type KycStatus } from "../api/kyc";

const POLL_MS = 2500;
const POLL_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes

export default function KycReturn() {
  const [params] = useSearchParams();
  const nav = useNavigate();

  const [status, setStatus] = React.useState<KycStatus | "error" | "none">(
    "none",
  );
  const [msg, setMsg] = React.useState<string>("");

  React.useEffect(() => {
    // read session id from URL params or localStorage fallback
    const sessionId =
      params.get("session_id") ||
      params.get("session") ||
      localStorage.getItem("kycSessionId");

    if (!sessionId) {
      setStatus("error");
      setMsg("Missing session_id. Please start verification again.");
      return;
    }

    // Persist for future retries
    const sessionIdStr: string = sessionId;
    localStorage.setItem("kycSessionId", sessionIdStr);

    let isCancelled = false;
    let timer: number | undefined;
    const startTs = Date.now();

    async function poll() {
      try {
        const s = await checkVerificationStatus(sessionIdStr);
        if (isCancelled) return;

        setStatus(s);

        if (s === "verified") {
          localStorage.setItem("kycVerified", "true");
          // Optionally clear the session id once verified
          // localStorage.removeItem('kycSessionId');
          nav("/app", { replace: true });
          return;
        }

        if (s === "requires_input") {
          setMsg(
            "Verification incomplete. Please submit all required information.",
          );
          // Optionally route back to /kyc/start so the user can re-open the flow
          // nav('/kyc/start', { replace: true });
          return;
        }

        // s === 'processing': continue polling until timeout
        if (Date.now() - startTs < POLL_TIMEOUT_MS) {
          timer = window.setTimeout(poll, POLL_MS);
        } else {
          setStatus("error");
          setMsg("Still processing. Please try again shortly.");
        }
      } catch (e: any) {
        if (isCancelled) return;
        setStatus("error");
        setMsg(e?.message || "Error checking verification status");
      }
    }

    poll();

    return () => {
      isCancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [params, nav]);

  return (
    <div style={{ maxWidth: 520, margin: "6rem auto", textAlign: "center" }}>
      <h1>Completing Verification…</h1>
      {status === "processing" && (
        <p>
          Your verification is being processed. This usually takes a moment.
        </p>
      )}
      {status === "requires_input" && (
        <>
          <p>{msg || "Verification requires additional information."}</p>
          <a href="/kyc/start">Continue verification</a>
        </>
      )}
      {status === "error" && (
        <>
          <p style={{ color: "red" }}>{msg || "Something went wrong."}</p>
          <a href="/kyc/start">Try again</a>
        </>
      )}
      {status === "none" && <p>Checking your status…</p>}
    </div>
  );
}
