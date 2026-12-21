import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import "./Admin.css";

import { supabase } from "../lib/supabase";

import SkillsManager from "../components/admin/SkillsManager";
import CertificatesManager from "../components/admin/CertificatesManager";
import InternshipsManager from "../components/admin/InternshipsManager";
import ProjectsManager from "../components/admin/ProjectsManager";
import ResumeManager from "../components/admin/ResumeManager";

import {
  LayoutDashboard,
  Award,
  Code2,
  BriefcaseBusiness,
  FolderKanban,
  FileText,
  LogOut,
  Loader2,
  User,
  ShieldCheck,
  ArrowUpRight,
  ChevronRight,
  Sparkles,
  Command,
} from "lucide-react";

type AdminUser = {
  email?: string;
};

type PageName =
  | "Dashboard"
  | "Skills"
  | "Certificates"
  | "Internships"
  | "Projects"
  | "Resume";

const menuItems: {
  name: PageName;
  icon: typeof LayoutDashboard;
  description: string;
}[] = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    description: "Portfolio overview",
  },
  {
    name: "Skills",
    icon: Code2,
    description: "Technical expertise",
  },
  {
    name: "Certificates",
    icon: Award,
    description: "Credentials and achievements",
  },
  {
    name: "Internships",
    icon: BriefcaseBusiness,
    description: "Professional experience",
  },
  {
    name: "Projects",
    icon: FolderKanban,
    description: "Featured work and builds",
  },
  {
    name: "Resume",
    icon: FileText,
    description: "Professional resume management",
  },
];

const pageVariants = {
  initial: {
    opacity: 0,
    y: 14,
    filter: "blur(5px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: "blur(3px)",
  },
};

export default function Admin() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [activePage, setActivePage] = useState<PageName>("Dashboard");

  const redirectToLogin = useCallback(() => {
    window.location.replace("/admin/login");
  }, []);

  const verifyAdmin = useCallback(
    async (email?: string) => {
      const { data: isAdmin, error } = await supabase.rpc("is_admin");

      if (error || !isAdmin) {
        await supabase.auth.signOut();
        redirectToLogin();
        return;
      }

      setUser({ email });
      setLoading(false);
    },
    [redirectToLogin]
  );

  useEffect(() => {
    let mounted = true;

    const checkUser = async () => {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (!mounted) return;

        if (error || !data.user) {
          redirectToLogin();
          return;
        }

        const { data: isAdmin, error: adminError } =
          await supabase.rpc("is_admin");

        if (!mounted) return;

        if (adminError || !isAdmin) {
          await supabase.auth.signOut();
          redirectToLogin();
          return;
        }

        setUser({ email: data.user.email ?? undefined });
        setLoading(false);
      } catch (error) {
        console.error("Admin verification failed:", error);

        if (mounted) {
          redirectToLogin();
        }
      }
    };

    void checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_OUT" || !session) {
        redirectToLogin();
        return;
      }

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        setTimeout(() => {
          if (mounted) {
            void verifyAdmin(session.user.email ?? undefined);
          }
        }, 0);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [redirectToLogin, verifyAdmin]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Logout failed:", error);
        setLoggingOut(false);
        return;
      }

      redirectToLogin();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case "Skills":
        return <SkillsManager />;

      case "Certificates":
        return <CertificatesManager />;

      case "Internships":
        return <InternshipsManager />;

      case "Projects":
        return <ProjectsManager />;

      case "Resume":
        return <ResumeManager />;

      default:
        return (
          <div className="admin-home">
            <section className="admin-welcome">
              <div className="admin-welcome-content">
                <motion.span
                  className="admin-eyebrow"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <Sparkles size={15} />
                  YOUR PERSONAL CONTROL CENTER
                </motion.span>

                <h2>
                  Manage Your
                  <br />
                  <span>Digital Identity.</span>
                </h2>

                <p>
                  Everything you need to maintain your professional
                  portfolio. Manage your technical skills, credentials,
                  internships, projects and resume from one secure workspace.
                </p>

                <div className="admin-security-badge">
                  <ShieldCheck size={17} />
                  <span>Secure Admin Environment</span>
                </div>

                <div className="admin-welcome-meta">
                  <span>
                    <span className="admin-live-dot" />
                    All systems operational
                  </span>

                  <span className="admin-meta-divider" />

                  <span>ARCHITVERSE ADMIN</span>
                </div>
              </div>

              <div className="admin-welcome-decoration">
                <div className="admin-orbit orbit-one" />
                <div className="admin-orbit orbit-two" />
                <div className="admin-orbit orbit-three" />

                <motion.div
                  className="admin-orbit-center"
                  animate={{
                    y: [0, -9, 0],
                    rotate: [0, 4, 0],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Code2 size={42} />
                </motion.div>
              </div>
            </section>

            <section className="admin-section-heading">
              <div>
                <span className="admin-eyebrow">
                  <Command size={14} />
                  WORKSPACE
                </span>

                <h2>Portfolio Management</h2>

                <p>
                  Select a workspace to manage your portfolio content.
                </p>
              </div>

              <div className="admin-section-count">
                <span>05</span>
                <small>MANAGEMENT MODULES</small>
              </div>
            </section>

            <section className="admin-stats">
              {menuItems.slice(1).map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.button
                    className="admin-stat-card"
                    key={item.name}
                    type="button"
                    onClick={() => setActivePage(item.name)}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.09,
                    }}
                    whileHover={{
                      y: -7,
                      scale: 1.015,
                    }}
                    whileTap={{
                      scale: 0.98,
                    }}
                  >
                    <div className="admin-stat-top">
                      <div className="admin-stat-icon">
                        <Icon size={23} />
                      </div>

                      <div className="admin-stat-arrow">
                        <ArrowUpRight size={19} />
                      </div>
                    </div>

                    <div className="admin-stat-info">
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                    </div>

                    <div className="admin-stat-link">
                      <span>Open workspace</span>
                      <ChevronRight size={16} />
                    </div>
                  </motion.button>
                );
              })}
            </section>

            <section className="admin-bottom-panel">
              <div className="admin-bottom-icon">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3>Your portfolio is in your hands.</h3>
                <p>
                  Changes made through this console are managed
                  through your connected Supabase database.
                </p>
              </div>

              <span className="admin-bottom-status">
                <span />
                Connected
              </span>
            </section>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-content">
          <div className="admin-loading-icon">
            <ShieldCheck size={30} />
          </div>

          <Loader2 className="admin-spinner" size={27} />

          <h2>ARCHITVERSE</h2>

          <p>Verifying secure administrator access...</p>

          <div className="admin-loading-track">
            <span />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-mark">A</div>

          <div>
            <h2>
              ARCHITVERSE<span>.</span>
            </h2>
            <p>ADMIN CONSOLE</p>
          </div>
        </div>

        <div className="admin-sidebar-label">
          <span>WORKSPACE</span>
          <span className="admin-sidebar-label-line" />
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                className={`admin-menu-item ${
                  isActive ? "active" : ""
                }`}
                type="button"
                onClick={() => setActivePage(item.name)}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {isActive && (
                  <motion.span
                    layoutId="admin-active-indicator"
                    className="admin-active-indicator"
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-account">
            <div className="admin-account-avatar">
              <User size={18} />
              <span className="admin-avatar-online" />
            </div>

            <div className="admin-account-details">
              <span>Administrator</span>
              <p title={user?.email}>{user?.email}</p>
            </div>
          </div>

          <button
            className="admin-logout"
            onClick={handleLogout}
            type="button"
            disabled={loggingOut}
          >
            {loggingOut ? (
              <Loader2 size={18} className="admin-spinner" />
            ) : (
              <LogOut size={18} />
            )}

            <span>
              {loggingOut ? "Signing Out..." : "Sign Out"}
            </span>
          </button>

          <div className="admin-sidebar-footer">
            <span>ARCHITVERSE</span>
            <span>© 2026</span>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>WORKSPACE</span>

            <span className="admin-breadcrumb-divider">/</span>

            <strong>{activePage}</strong>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-status">
              <span />
              System Online
            </div>

            <div className="admin-topbar-avatar">
              <User size={18} />
            </div>
          </div>
        </header>

        <div className="admin-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{
                duration: 0.28,
                ease: "easeOut",
              }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}