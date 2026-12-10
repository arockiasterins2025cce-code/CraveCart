import { ArrowLeft, ArrowRight, UtensilsCrossed } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import api, { getErrorMessage } from "../services/api";

export default function PasswordRecovery({ mode }) {
  const isReset = mode === "reset";
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const [resetComplete, setResetComplete] = useState(searchParams.get("complete") === "1");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const tokenMissing = isReset && !token && !resetComplete;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (isReset && password !== confirmation) {
      setError("Your passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = isReset
        ? await api.post("/auth/reset-password", { token, password })
        : await api.post("/auth/forgot-password", { email });
      setNotice(data.message);
      if (isReset) {
        setResetComplete(true);
        navigate("/reset-password?complete=1", { replace: true });
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="auth-page">
    <div className="auth-image">
      <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1100&q=88" alt="A table filled with freshly cooked food" />
      <Link to="/" className="auth-image-brand"><UtensilsCrossed size={20} /> crave<span>cart</span></Link>
      <div className="auth-image-copy"><span>✳ &nbsp;A LITTLE JOY, DELIVERED</span><h2>Good things<br />are on the <em>way.</em></h2></div>
      <div className="auth-photo-credit">REAL FOOD. REAL GOOD.</div>
    </div>
    <div className="auth-panel">
      <Link to="/signin" className="back-link"><ArrowLeft size={15} /> Back to sign in</Link>
      <div className="auth-form-wrap">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR TABLE IS WAITING</div>
        <h1>{isReset ? "Choose a new password." : "Let’s get you back in."}</h1>
        <p className="auth-subtitle">{isReset ? "Enter a new password for your account." : "Enter your email and we’ll send a secure password reset link if an account matches."}</p>
        {(error || tokenMissing) && <div className="error-banner" role="alert">{error || "This reset link is incomplete. Request a new one."}</div>}
        {resetComplete && <div className="success-banner" role="status">{notice || "Your password has been reset. You can now sign in."}</div>}
        {notice && !resetComplete && <div className="success-banner" role="status">{notice}</div>}
        {!tokenMissing && !resetComplete && <form className="auth-form" onSubmit={submit}>
          {isReset ? <>
            <label>New password<input type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your new password" /></label>
            <label>Confirm new password<input type="password" autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Enter your new password again" /></label>
          </> : <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>}
          <button className="button button-dark auth-submit" disabled={submitting}>{submitting ? "One moment…" : isReset ? <>Reset password <ArrowRight size={16} /></> : <>Send reset link <ArrowRight size={16} /></>}</button>
        </form>}
        {resetComplete && <p className="auth-switch"><Link to="/signin">Sign in with your new password</Link></p>}
        {notice && !isReset && <p className="auth-switch"><Link to="/signin">Return to sign in</Link></p>}
        {tokenMissing && <p className="auth-switch"><Link to="/forgot-password">Request a reset link</Link></p>}
      </div>
      <span className="auth-footer">CRAVINGS MADE SMART. — CRAVECART</span>
    </div>
  </main>;
}
