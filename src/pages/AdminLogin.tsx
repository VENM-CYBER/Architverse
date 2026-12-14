import { useState, type FormEvent } from "react";

import {
  LockKeyhole,
  Mail,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Eye,
  EyeOff,
  Fingerprint,
  Sparkles,
  AlertCircle,
} from "lucide-react";

import { motion } from "framer-motion";

import { supabase } from "../lib/supabase";
import SecurityScene from "../components/admin/SecurityScene";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      // Step 1: Authenticate user with Supabase
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        if (
          loginError.message.toLowerCase().includes("invalid login")
        ) {
          throw new Error("Incorrect email or password.");
        }

        if (
          loginError.message.toLowerCase().includes("not confirmed")
        ) {
          throw new Error("Please verify your email address first.");
        }

        throw loginError;
      }

      if (!data.user) {
        throw new Error("Unable to verify your account.");
      }

      // Step 2: Verify administrator privileges
      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError || !isAdmin) {
        await supabase.auth.signOut();

        throw new Error(
          adminError
            ? "Administrator verification failed."
            : "Access denied. Administrator privileges required."
        );
      }

      // Step 3: Redirect verified administrator
      window.location.replace("/admin");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      {/* Background effects */}
      <div className="login-background-grid" />

      <div className="login-background-glow login-glow-left" />
      <div className="login-background-glow login-glow-right" />

      <motion.div
        className="login-experience"
        initial={{
          opacity: 0,
          y: 35,
          scale: 0.97,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.85,
          ease: "easeOut",
        }}
      >
        {/* =================================
            LEFT SIDE - LOGIN FORM
        ================================= */}

        <section className="login-form-panel">
          {/* Brand */}
          <div className="login-brand">
            <div className="login-brand-symbol">
              <ShieldCheck size={24} />
            </div>

            <span>ARCHITVERSE</span>
          </div>

          {/* Form content */}
          <div className="login-form-content">
            <motion.div
              className="login-eyebrow"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Sparkles size={14} />
              SECURE ADMIN ACCESS
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Welcome <span>Back.</span>
            </motion.h1>

            <motion.p
              className="login-subtitle"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Sign in to access your portfolio control center.
            </motion.p>

            <form onSubmit={handleLogin}>
              {/* Email */}
              <div className="login-field">
                <label htmlFor="admin-email">
                  EMAIL ADDRESS
                </label>

                <div className="login-input">
                  <Mail size={18} />

                  <input
                    id="admin-email"
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-field">
                <div className="login-label-row">
                  <label htmlFor="admin-password">
                    PASSWORD
                  </label>

                  <span>ADMIN ONLY</span>
                </div>

                <div className="login-input">
                  <LockKeyhole size={18} />

                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <motion.div
                  className="login-error"
                  initial={{
                    opacity: 0,
                    y: -8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  role="alert"
                >
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Submit button */}
              <motion.button
                type="submit"
                className="login-submit"
                disabled={loading}
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
              >
                {loading ? (
                  <>
                    <Loader2
                      size={19}
                      className="login-spinner"
                    />
                    Verifying Access...
                  </>
                ) : (
                  <>
                    Sign In Securely
                    <ArrowRight size={19} />
                  </>
                )}
              </motion.button>
            </form>

            {/* Security divider */}
            <div className="login-divider">
              <span />
              <small>AUTHORIZED ACCESS ONLY</small>
              <span />
            </div>

            {/* Authentication protection */}
            <div className="login-protection">
              <ShieldCheck size={17} />

              <span>
                Protected by Supabase Authentication
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="login-form-footer">
            © {new Date().getFullYear()} ARCHITVERSE
          </div>
        </section>

        {/* =================================
            RIGHT SIDE - REAL 3D SCENE
        ================================= */}

        <section className="login-visual-panel">
          {/* Visual background */}
          <div className="visual-grid" />

          {/* Top status */}
          <div className="visual-top-label">
            <span>
              <span className="visual-status-dot" />
              SECURITY INFRASTRUCTURE
            </span>

            <ShieldCheck size={19} />
          </div>

          {/* Actual Three.js 3D shield */}
          <div className="visual-scene">
            <SecurityScene />
          </div>

          {/* Security information */}
          <motion.div
            className="visual-information"
            initial={{
              opacity: 0,
              y: 15,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.65,
              duration: 0.6,
            }}
          >
            <div className="visual-information-icon">
              <Fingerprint size={22} />
            </div>

            <div>
              <h3>Security First.</h3>

              <p>
                Your digital workspace, protected by
                secure authentication.
              </p>
            </div>
          </motion.div>

          {/* Bottom status */}
          <div className="visual-bottom-label">
            <span>ENCRYPTED SESSION</span>

            <span>● SYSTEM ONLINE</span>
          </div>
        </section>
      </motion.div>

      {/* Global footer */}
      <footer className="login-global-footer">
        <span />
        ARCHITVERSE · ADMINISTRATOR PORTAL
      </footer>
    </main>
  );
}