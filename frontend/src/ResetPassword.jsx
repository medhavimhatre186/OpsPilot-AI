
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowLeft
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function ResetPassword() {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Password reset link is missing or invalid.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            token,
            new_password: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to reset password."
        );
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(
        err.message || "Unable to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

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

        {success ? (
          <div className="auth-heading">

            <CheckCircle2
              size={48}
              color="#22c55e"
            />

            <h2>Password Reset Successful!</h2>

            <p>
              Your password has been updated.
              You can now log in using your new password.
            </p>

            <Link
              to="/"
              className="auth-submit reset-login-link"
            >
              <ArrowLeft size={18} />
              Back to Login
            </Link>

          </div>
        ) : (
          <>
            <div className="auth-heading">
              <h2>Create New Password</h2>

              <p>
                Enter and confirm your new password below.
              </p>
            </div>

            <form onSubmit={handleResetPassword}>

              <div className="auth-input-group">
                <label>New Password</label>

                <div className="auth-input-wrapper">
                  <Lock size={18} />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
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

              <div className="auth-input-group">
                <label>Confirm New Password</label>

                <div className="auth-input-wrapper">
                  <KeyRound size={18} />

                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    minLength={8}
                    maxLength={128}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-message">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading || !token}
              >
                {loading
                  ? "Updating Password..."
                  : (
                    <>
                      <Lock size={18} />
                      Reset Password
                    </>
                  )}
              </button>

            </form>

            <div className="auth-switch">
              <Link to="/">
                <ArrowLeft size={16} />
                Back to Sign In
              </Link>
            </div>
          </>
        )}

        <div className="auth-footer">
          Secured access • OpsPilot AI
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;

