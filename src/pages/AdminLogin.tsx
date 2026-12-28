import { useState, type FormEvent } from "react";
import "./Admin.css";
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
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        const message = loginError.message.toLowerCase();

        if (message.includes("invalid login")) {
          throw new Error("Incorrect email or password.");
        }

        if (message.includes("not confirmed")) {
          throw new Error("Please verify your email address first.");
        }

        throw loginError;
      }

      if (!data.user) {
        throw new Error("Unable to verify your account.");
      }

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
      <div className="login-background-grid" />

      <div className="login-background-glow login-glow-left" />
      <div className="login-background-glow login-glow-right" />

      <motion.div
        className="login-experience"
        initial={{ opacity: 0, y: 35, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: "easeOut" }}
      >
        {/* LEFT — LOGIN FORM */}

        <section className="login-form-panel">
          <div className="login-brand">
            <div className="login-brand-symbol">
              <ShieldCheck size={24} />
            </div>

            <span>ARCHITVERSE</span>
          </div>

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
              {/* EMAIL */}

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

              {/* PASSWORD */}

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

              {/* ERROR */}

              {error && (
                <motion.div
                  className="login-error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                >
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* SUBMIT */}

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

            <div className="login-divider">
              <span />
              <small>AUTHORIZED ACCESS ONLY</small>
              <span />
            </div>

            <div className="login-protection">
              <ShieldCheck size={17} />

              <span>
                Protected by Supabase Authentication
              </span>
            </div>
          </div>

          <div className="login-form-footer">
            © {new Date().getFullYear()} ARCHITVERSE
          </div>
        </section>

        {/* RIGHT — CSS 3D SECURITY VISUAL */}

        <section className="login-visual-panel">
          <div className="visual-grid" />

          <div className="visual-top-label">
            <span>
              <span className="visual-status-dot" />
              SECURITY INFRASTRUCTURE
            </span>

            <ShieldCheck size={19} />
          </div>

          <div className="visual-scene">
            <motion.div
              className="security-3d-object"
              animate={{
                rotateY: [0, 8, 0, -8, 0],
                rotateX: [0, 3, 0, -3, 0],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="security-orbit orbit-a" />
              <div className="security-orbit orbit-b" />
              <div className="security-orbit orbit-c" />

              <div className="security-shield-glow" />

              <div className="security-energy energy-one" />
              <div className="security-energy energy-two" />

              <div className="security-shield">
                <div className="shield-inner">
                  <ShieldCheck size={75} strokeWidth={1.4} />
                </div>
              </div>

              <div className="security-particles">
                <span style={{ top: "-120px", left: "20px" }} />
                <span style={{ top: "90px", left: "-125px" }} />
                <span style={{ top: "125px", left: "115px" }} />
                <span style={{ top: "-35px", left: "145px" }} />
                <span style={{ top: "150px", left: "-20px" }} />
                <span style={{ top: "-150px", left: "-95px" }} />
              </div>
            </motion.div>
          </div>

          <motion.div
            className="visual-information"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.6 }}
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

          <div className="visual-bottom-label">
            <span>ENCRYPTED SESSION</span>
            <span>● SYSTEM ONLINE</span>
          </div>
        </section>
      </motion.div>

      <footer className="login-global-footer">
        <span />
        ARCHITVERSE · ADMINISTRATOR PORTAL
      </footer>
    </main>
  );
}