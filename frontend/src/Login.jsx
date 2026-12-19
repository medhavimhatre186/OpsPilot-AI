
import { useState } from "react";

import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck,
  ArrowLeft,
  KeyRound
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Login and registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "register" : "login";

      const payload = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await fetch(
        `${API_URL}/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Authentication failed."
        );
      }

      if (isRegister) {
        setIsRegister(false);
        setPassword("");
        setSuccess(
          "Account created successfully! Please log in."
        );
      } else {
        onLogin(data);
      }

    } catch (err) {
      setError(
        err.message || "Unable to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };


  // Forgot password
  const handleForgotPassword = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to process request."
        );
      }

      setSuccess(
        data.message ||
        "If an account exists, password reset instructions will be sent."
      );

    } catch (err) {
      setError(
        err.message || "Unable to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };


  // Return to login
  const backToLogin = () => {
    setIsForgotPassword(false);
    setIsRegister(false);
    setError("");
    setSuccess("");
    setPassword("");
  };


  return (
    <div className="auth-page">

      <div className="auth-card">

        {/* Brand */}
        <div className="auth-brand">

          <div className="auth-logo">
            <ShieldCheck size={30} />
          </div>

          <h1>
            OpsPilot <span>AI</span>
          </h1>

          <p>
            Intelligent DevOps Monitoring Platform
          </p>

        </div>


        {/* Heading */}
        <div className="auth-heading">

          <h2>
            {isForgotPassword
              ? "Forgot your password?"
              : isRegister
                ? "Create your account"
                : "Welcome back"}
          </h2>

          <p>
            {isForgotPassword
              ? "Enter your registered email to receive a password reset link."
              : isRegister
                ? "Register to get started with OpsPilot AI."
                : "Sign in to continue to your dashboard."}
          </p>

        </div>


        {/* Forgot Password Form */}
        {isForgotPassword ? (

          <form onSubmit={handleForgotPassword}>

            <div className="auth-input-group">

              <label>Email Address</label>

              <div className="auth-input-wrapper">

                <Mail size={18} />

                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

              </div>

            </div>


            {error && (
              <div className="auth-message">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-message">
                {success}
              </div>
            )}


            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >

              {loading
                ? "Sending..."
                : (
                  <>
                    <Mail size={18} />
                    Send Reset Link
                  </>
                )}

            </button>


            <div className="auth-switch">

              <button
                type="button"
                onClick={backToLogin}
              >
                <ArrowLeft size={16} />
                Back to Sign In
              </button>

            </div>

          </form>

        ) : (

          /* Login and Registration Form */
          <form onSubmit={handleSubmit}>

            {isRegister && (

              <div className="auth-input-group">

                <label>Full Name</label>

                <div className="auth-input-wrapper">

                  <User size={18} />

                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    required
                  />

                </div>

              </div>

            )}


            <div className="auth-input-group">

              <label>Email Address</label>

              <div className="auth-input-wrapper">

                <Mail size={18} />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

              </div>

            </div>


            <div className="auth-input-group">

              <label>Password</label>

              <div className="auth-input-wrapper">

                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >

                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}

                </button>

              </div>

            </div>


            {/* Forgot Password Link */}
            {!isRegister && (

              <div className="forgot-password-link">

                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(true);
                    setError("");
                    setSuccess("");
                  }}
                >

                  <KeyRound size={15} />
                  Forgot Password?

                </button>

              </div>

            )}


            {error && (
              <div className="auth-message">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-message">
                {success}
              </div>
            )}


            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >

              {loading
                ? "Please wait..."
                : isRegister
                  ? (
                    <>
                      <UserPlus size={18} />
                      Create Account
                    </>
                  )
                  : (
                    <>
                      <LogIn size={18} />
                      Sign In
                    </>
                  )}

            </button>

          </form>

        )}


        {/* Login/Register Switch */}
        {!isForgotPassword && (

          <div className="auth-switch">

            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setSuccess("");
              }}
            >

              {isRegister
                ? "Sign In"
                : "Create Account"}

            </button>

          </div>

        )}


        {/* Footer */}
        <div className="auth-footer">

          Secured access • OpsPilot AI

        </div>

      </div>

    </div>
  );
}

export default Login;

