import { ArrowLeft, ArrowRight, Eye, EyeOff, UtensilsCrossed } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, signIn, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const schema = z.object({
    name: isRegister ? z.string().trim().min(2).max(80) : z.string().optional(),
    email: z.string().trim().email(),
    password: z.string().min(1),
    role: z.enum(["customer", "vendor"]).optional()
  });
  const { register: registerField, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", role: "customer" }
  });
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : user.role === "vendor" ? "/vendor" : "/dashboard"} replace />;

  async function submit(form) {
    setError("");
    try {
      const account = isRegister ? await register(form) : await signIn({ email: form.email, password: form.password });
      const destination = account.role === "admin" ? "/admin" : account.role === "vendor" ? "/vendor" : location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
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
      <Link to="/" className="back-link"><ArrowLeft size={15} /> Back home</Link>
      <div className="auth-form-wrap">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR TABLE IS WAITING</div>
        <h1>{isRegister ? "Come on in." : "Welcome back."}</h1>
        <p className="auth-subtitle">{isRegister ? "Create your account and let the good food find you." : "Sign in to pick up right where you left off."}</p>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit(submit)}>
          {isRegister && <>
            <label>Your name<input {...registerField("name")} autoComplete="name" placeholder="What should we call you?" />{errors.name && <small className="field-error">{errors.name.message}</small>}</label>
            <label>I’m joining as<select {...registerField("role")}><option value="customer">Customer</option><option value="vendor">Food vendor / home chef</option></select></label>
          </>}
          <label>Email address<input {...registerField("email")} type="email" autoComplete="email" placeholder="you@example.com" />{errors.email && <small className="field-error">{errors.email.message}</small>}</label>
          <label>Password<span className="password-field">
            <input {...registerField("password")} type={showPassword ? "text" : "password"} required autoComplete={isRegister ? "new-password" : "current-password"} placeholder="Your password" />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </span></label>
          {!isRegister && <div className="auth-password-help"><Link to="/forgot-password">Forgot password?</Link></div>}
          {errors.password && <small className="field-error">{errors.password.message}</small>}
          <button className="button button-dark auth-submit" disabled={isSubmitting}>{isSubmitting ? "One moment…" : isRegister ? <>Create your account <ArrowRight size={16} /></> : <>Sign in <ArrowRight size={16} /></>}</button>
          {isRegister && <small className="auth-role-note">Vendor accounts are reviewed before listings can go live. Admin access is never available during signup.</small>}
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "New around here?"} <Link to={isRegister ? "/signin" : "/signup"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
      </div>
      <span className="auth-footer">CRAVINGS MADE SMART. — CRAVECART</span>
    </div>
  </main>;
}
