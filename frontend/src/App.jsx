
import { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";

import LogAnalyzer from "./LogAnalyzer";
import Troubleshooting from "./Troubleshooting";
import Login from "./Login";
import AnalysisHistory from "./AnalysisHistory";
import AlertCenter from "./AlertCenter";
import ResetPassword from "./ResetPassword";

import {
  Activity,
  LayoutDashboard,
  Server,
  BrainCircuit,
  FileText,
  Settings,
  Cpu,
  HardDrive,
  MemoryStick,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  LogOut,
  History,
  Clock,
  Monitor
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import "./index.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// ==========================================
// REUSABLE METRIC CARD
// ==========================================

function MetricCard({ name, value, icon: Icon, color, loading }) {
  const numericValue = Number(value);

  const safeValue = Number.isFinite(numericValue)
    ? Math.min(100, Math.max(0, numericValue))
    : 0;

  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{name}</span>

        <div className="metric-icon" style={{ color }}>
          <Icon size={21} />
        </div>
      </div>

      <h2>
        {loading
          ? "..."
          : value !== undefined && value !== null
            ? `${numericValue.toFixed(1)}%`
            : "--"}
      </h2>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${safeValue}%`,
            background: color
          }}
        />
      </div>

      <small>Current utilization</small>
    </div>
  );
}

// ==========================================
// RESOURCE CHART
// ==========================================

function ResourceChart({ history, error }) {
  return (
    <div className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h3>Resource Monitoring</h3>
          <p>Live CPU and memory utilization</p>
        </div>

        <span className="live-label">● LIVE</span>
      </div>

      <div className="chart-container">
        {history.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient
                  id="cpuGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>

                <linearGradient
                  id="memoryGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#26364d" strokeDasharray="3 3" />

              <XAxis
                dataKey="time"
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                minTickGap={25}
              />

              <YAxis
                domain={[0, 100]}
                stroke="#64748b"
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                contentStyle={{
                  background: "#101b2d",
                  border: "1px solid #26364d",
                  borderRadius: "10px",
                  color: "#e2e8f0"
                }}
              />

              <Area
                type="monotone"
                dataKey="cpu"
                name="CPU"
                stroke="#38bdf8"
                fill="url(#cpuGradient)"
                strokeWidth={2}
              />

              <Area
                type="monotone"
                dataKey="memory"
                name="Memory"
                stroke="#a78bfa"
                fill="url(#memoryGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="empty-state">
            {error
              ? "Backend unavailable. Check your connection."
              : "Collecting system data..."}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// SYSTEM INFORMATION
// ==========================================

function SystemInformation({ stats, error }) {
  return (
    <div className="panel system-panel">
      <div className="panel-heading">
        <div>
          <h3>System Information</h3>
          <p>Environment details</p>
        </div>

        <Server size={20} color="#38bdf8" />
      </div>

      <div className="system-detail">
        <span>Operating System</span>
        <strong>{stats?.platform ?? "Loading..."}</strong>
      </div>

      <div className="system-detail">
        <span>Processor</span>
        <strong>{stats?.processor || "Not available"}</strong>
      </div>

      <div className="system-detail">
        <span>Backend Status</span>
        <strong className={error ? "danger" : "success"}>
          {error ? "Offline" : "Online"}
        </strong>
      </div>

      <div className="system-detail">
        <span>Refresh Interval</span>
        <strong>5 seconds</strong>
      </div>
    </div>
  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {

  const location = useLocation();

  // ========================================
  // AUTHENTICATION
  // ========================================

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    sessionStorage.getItem("opspilot_token")
  );

  const [authLoading, setAuthLoading] = useState(true);

  // ========================================
  // DASHBOARD STATES
  // ========================================

  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [active, setActive] = useState("Dashboard");
  const [lastUpdated, setLastUpdated] = useState(null);

  // ========================================
  // ANOMALY DETECTION
  // ========================================

  const [anomaly, setAnomaly] = useState(null);
  const [anomalyLoading, setAnomalyLoading] = useState(true);
  const [anomalyError, setAnomalyError] = useState(false);

  // ========================================
  // PERSISTENT NOTIFICATION STATES
  // ========================================

  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  const previousAlertStates = useRef({});

  // ========================================
  // VERIFY LOGIN SESSION
  // ========================================

  useEffect(() => {
    async function verifySession() {

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Session expired");
        }

        const data = await response.json();
        setUser(data);

      } catch (err) {

        console.error("Session verification failed:", err);

        sessionStorage.removeItem("opspilot_token");

        setToken(null);
        setUser(null);

      } finally {
        setAuthLoading(false);
      }
    }

    verifySession();

  }, []);

  // ========================================
  // LOGIN
  // ========================================

  function handleLogin(data) {

    sessionStorage.setItem(
      "opspilot_token",
      data.access_token
    );

    setToken(data.access_token);
    setUser(data.user);
  }

  // ========================================
  // LOGOUT
  // ========================================

  function handleLogout() {

    sessionStorage.removeItem("opspilot_token");

    setToken(null);
    setUser(null);

    setStats(null);
    setHistory([]);
    setAnomaly(null);
    setLastUpdated(null);

    setAlerts([]);

    previousAlertStates.current = {};

    setActive("Dashboard");

    setLoading(true);
    setAnomalyLoading(true);

    setError(false);
    setAnomalyError(false);
    setAlertsLoading(false);
  }

  // ========================================
  // FETCH SYSTEM STATISTICS
  // ========================================

  const fetchStats = useCallback(async () => {

    if (!token) return;

    try {

      const response = await fetch(
        `${API_URL}/api/system-stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("System statistics API error");
      }

      const data = await response.json();

      setStats(data);
      setError(false);
      setLastUpdated(new Date());

      setHistory(previous => [
        ...previous.slice(-29),
        {
          time: new Date().toLocaleTimeString(),
          cpu: Number(data.cpu_usage) || 0,
          memory: Number(data.memory_usage) || 0
        }
      ]);

    } catch (err) {

      console.error("System statistics error:", err);
      setError(true);

    } finally {

      setLoading(false);
    }

  }, [token]);

  // ========================================
  // FETCH ANOMALY DETECTION
  // ========================================

  const fetchAnomaly = useCallback(async () => {

    if (!token) return;

    try {

      const response = await fetch(
        `${API_URL}/api/anomaly-detection`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("Anomaly detection API error");
      }

      const data = await response.json();

      setAnomaly(data);
      setAnomalyError(false);

    } catch (err) {

      console.error("Anomaly detection error:", err);

      setAnomaly(null);
      setAnomalyError(true);

    } finally {

      setAnomalyLoading(false);
    }

  }, [token]);

  // ========================================
  // FETCH SAVED ALERTS FROM DATABASE
  // ========================================

  const fetchAlerts = useCallback(async () => {

    if (!token) return;

    setAlertsLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/api/alerts/`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load alerts");
      }

      const data = await response.json();

      setAlerts(
        Array.isArray(data.alerts)
          ? data.alerts
          : []
      );

    } catch (err) {

      console.error("Alert loading error:", err);

    } finally {

      setAlertsLoading(false);
    }

  }, [token]);

  // ========================================
  // CREATE AND SAVE ALERT
  // ========================================

  const createAlert = useCallback(async (alertData) => {

    if (!token) return;

    try {

      const response = await fetch(
        `${API_URL}/api/alerts/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(alertData)
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      if (!response.ok) {

        const errorData = await response.json().catch(() => ({}));

        throw new Error(
          errorData.detail || "Unable to save alert"
        );
      }

      const savedAlert = await response.json();

      setAlerts(previous => [
        savedAlert,
        ...previous.filter(
          alert => alert.id !== savedAlert.id
        )
      ].slice(0, 50));

      return savedAlert;

    } catch (err) {

      console.error("Alert creation error:", err);
    }

  }, [token]);

  // ========================================
  // LOAD ALERTS WHEN USER LOGS IN
  // ========================================

  useEffect(() => {

    if (user && token) {
      fetchAlerts();
    } else {
      setAlerts([]);
    }

  }, [user, token, fetchAlerts]);

  // ========================================
  // AUTOMATIC RESOURCE ALERT DETECTION
  // ========================================

  useEffect(() => {

    if (!stats || !user || !token) return;

    const resources = [
      {
        name: "CPU",
        value: Number(stats.cpu_usage),
        warning: 70,
        critical: 85
      },
      {
        name: "Memory",
        value: Number(stats.memory_usage),
        warning: 70,
        critical: 85
      },
      {
        name: "Disk",
        value: Number(stats.disk_usage),
        warning: 80,
        critical: 90
      }
    ];

    resources.forEach(resource => {

      if (!Number.isFinite(resource.value)) return;

      const severity =
        resource.value >= resource.critical
          ? "critical"
          : resource.value >= resource.warning
            ? "warning"
            : null;

      const previousSeverity =
        previousAlertStates.current[resource.name];

      if (severity && severity !== previousSeverity) {

        createAlert({
          title: `${resource.name} Usage ${
            severity === "critical" ? "Critical" : "Warning"
          }`,
          message: `${resource.name} usage has reached ${resource.value.toFixed(1)}%.`,
          severity
        });
      }

      previousAlertStates.current[resource.name] = severity;

    });

  }, [stats, user, token, createAlert]);

  // ========================================
  // MARK ONE OR ALL ALERTS AS READ
  // ========================================

  async function markAlertsRead(id) {

    if (!token) return;

    const endpoint = id === undefined
      ? `${API_URL}/api/alerts/read-all`
      : `${API_URL}/api/alerts/${id}/read`;

    try {

      const response = await fetch(
        endpoint,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update alert status");
      }

      setAlerts(previous =>
        previous.map(alert =>
          id === undefined || alert.id === id
            ? { ...alert, read: true }
            : alert
        )
      );

    } catch (err) {

      console.error("Mark alert as read error:", err);
    }
  }

  // ========================================
  // DELETE ALL ALERTS
  // ========================================

  async function clearAlerts() {

    if (!token) return;

    try {

      const response = await fetch(
        `${API_URL}/api/alerts/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to clear alerts");
      }

      setAlerts([]);

    } catch (err) {

      console.error("Clear alerts error:", err);
    }
  }

  // ========================================
  // SYNCHRONIZE INDIVIDUAL ALERT DELETION
  // ========================================

  useEffect(() => {

    function handleAlertDeleted(event) {
      const deletedId = event.detail?.id;

      if (deletedId === undefined || deletedId === null) return;

      setAlerts(previous =>
        previous.filter(alert => alert.id !== deletedId)
      );
    }

    window.addEventListener(
      "opspilot-alert-deleted",
      handleAlertDeleted
    );

    return () => {
      window.removeEventListener(
        "opspilot-alert-deleted",
        handleAlertDeleted
      );
    };

  }, []);

  // ========================================
  // START LIVE MONITORING
  // ========================================

  useEffect(() => {

    if (!user || !token) return;

    fetchStats();
    fetchAnomaly();

    const statsTimer = setInterval(fetchStats, 5000);
    const anomalyTimer = setInterval(fetchAnomaly, 10000);

    return () => {
      clearInterval(statsTimer);
      clearInterval(anomalyTimer);
    };

  }, [user, token, fetchStats, fetchAnomaly]);

  // ========================================
  // METRICS
  // ========================================

  const metrics = [
    {
      name: "CPU Usage",
      value: stats?.cpu_usage,
      icon: Cpu,
      color: "#38bdf8"
    },
    {
      name: "Memory Usage",
      value: stats?.memory_usage,
      icon: MemoryStick,
      color: "#a78bfa"
    },
    {
      name: "Disk Usage",
      value: stats?.disk_usage,
      icon: HardDrive,
      color: "#34d399"
    }
  ];

  // ========================================
  // NAVIGATION
  // ========================================

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "System Monitor", icon: Server },
    { name: "AI Log Analyzer", icon: FileText },
    { name: "Analysis History", icon: History },
    { name: "Troubleshooting Assistant", icon: BrainCircuit },
    { name: "Settings", icon: Settings }
  ];

  // ========================================
  // PASSWORD RESET PAGE
  // ========================================

  if (location.pathname === "/reset-password") {
    return <ResetPassword />;
  }

  // ========================================
  // AUTHENTICATION LOADING
  // ========================================

  if (authLoading) {

    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-brand">

            <div className="auth-logo">
              <Activity size={30} />
            </div>

            <h1>OpsPilot <span>AI</span></h1>

            <p>Verifying your login session...</p>

          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // LOGIN PAGE
  // ========================================

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // ========================================
  // MAIN DASHBOARD
  // ========================================

  return (

    <div className="app-layout">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            <Activity size={25} />
          </div>

          <div>
            <h2>OpsPilot <span>AI</span></h2>
            <small>DEVOPS INTELLIGENCE</small>
          </div>

        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>

          {navigation.map(item => {

            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  active === item.name ? "active" : ""
                }`}
                onClick={() => setActive(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="user-avatar">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <div>
            <h1>{active}</h1>

            <p>
              Monitor, analyze and manage your infrastructure.
            </p>
          </div>

          <div className="top-actions">

            <AlertCenter
              alerts={alerts}
              onMarkRead={markAlertsRead}
              onClear={clearAlerts}
              token={token}
            />

            <div className="profile">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <button
              className="refresh-button"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={16} />
              Logout
            </button>

          </div>

        </header>

        {/* AI LOG ANALYZER */}

        {active === "AI Log Analyzer" ? (

          <LogAnalyzer token={token} />

        ) : active === "Troubleshooting Assistant" ? (

          <Troubleshooting token={token} />

        ) : active === "Analysis History" ? (

          <AnalysisHistory token={token} />

        ) : active === "Dashboard" ? (

          <>

            <section className="welcome">

              <div>

                <span className="eyebrow">
                  DEVOPS CONTROL CENTER
                </span>

                <h2>Welcome to OpsPilot AI, {user.name}!</h2>

                <p>
                  Your infrastructure intelligence at a glance.
                </p>

                {lastUpdated && (
                  <small className="history-date">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </small>
                )}

              </div>

              <button
                className="refresh-button"
                onClick={fetchStats}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>

            </section>

            <div className="section-title">

              <div>
                <h3>System Overview</h3>
                <p>Live resource utilization from your computer</p>
              </div>

              <span className={`connection ${error ? "offline" : ""}`}>

                {error ? (
                  <AlertCircle size={15} />
                ) : (
                  <CheckCircle2 size={15} />
                )}

                {error ? "Disconnected" : "Backend Connected"}

              </span>

            </div>

            <section className="metrics-grid">

              {metrics.map(metric => (

                <MetricCard
                  key={metric.name}
                  {...metric}
                  loading={loading}
                />

              ))}

            </section>

            {/* ANOMALY DETECTION */}

            <section className="panel anomaly-panel">

              <div className="panel-heading">

                <div>

                  <span className="eyebrow">
                    MACHINE LEARNING
                  </span>

                  <h3>System Anomaly Detection</h3>

                  <p>Isolation Forest resource analysis</p>

                </div>

                <BrainCircuit size={25} color="#38bdf8" />

              </div>

              {anomalyLoading ? (

                <p className="empty-state">
                  Running anomaly detection...
                </p>

              ) : anomaly ? (

                <div className="anomaly-content">

                  <div
                    className={`anomaly-status ${
                      anomaly.is_anomaly
                        ? "anomaly-danger"
                        : "anomaly-normal"
                    }`}
                  >

                    {anomaly.is_anomaly ? (
                      <AlertCircle size={22} />
                    ) : (
                      <CheckCircle2 size={22} />
                    )}

                    <div>
                      <strong>{anomaly.status}</strong>
                      <p>{anomaly.message}</p>
                    </div>

                  </div>

                  <div className="anomaly-score">
                    <span>ML Anomaly Score</span>

                    <strong>
                      {anomaly.anomaly_score ?? "N/A"}
                    </strong>
                  </div>

                  <div className="anomaly-metrics">

                    <div>
                      <span>CPU</span>
                      <strong>
                        {anomaly.metrics?.cpu_usage ?? "--"}%
                      </strong>
                    </div>

                    <div>
                      <span>Memory</span>
                      <strong>
                        {anomaly.metrics?.memory_usage ?? "--"}%
                      </strong>
                    </div>

                    <div>
                      <span>Disk</span>
                      <strong>
                        {anomaly.metrics?.disk_usage ?? "--"}%
                      </strong>
                    </div>

                  </div>

                  <button
                    className="refresh-button"
                    onClick={() => {
                      setAnomalyLoading(true);
                      fetchAnomaly();
                    }}
                  >
                    <RefreshCw size={16} />
                    Run Detection Again
                  </button>

                </div>

              ) : (

                <div className="empty-state">

                  <p>
                    {anomalyError
                      ? "Unable to load ML detection results. Check your backend."
                      : "Waiting for ML results..."}
                  </p>

                  <button
                    className="refresh-button"
                    onClick={() => {
                      setAnomalyLoading(true);
                      fetchAnomaly();
                    }}
                  >
                    <RefreshCw size={16} />
                    Retry Detection
                  </button>

                </div>

              )}

            </section>

            <section className="content-grid">

              <ResourceChart
                history={history}
                error={error}
              />

              <SystemInformation
                stats={stats}
                error={error}
              />

            </section>

            <footer>
              <span>© 2026 OpsPilot AI</span>

              <span>
                Intelligent DevOps Monitoring Platform
              </span>
            </footer>

          </>

        ) : active === "System Monitor" ? (

          <div className="monitor-page">

            <section className="welcome">

              <div>

                <span className="eyebrow">
                  LIVE INFRASTRUCTURE MONITORING
                </span>

                <h2>System Resource Monitor</h2>

                <p>
                  Track your computer's CPU, memory and disk utilization.
                </p>

                {lastUpdated && (
                  <small className="history-date">
                    <Clock size={13} />
                    {" "}Last updated: {lastUpdated.toLocaleTimeString()}
                  </small>
                )}

              </div>

              <button
                className="refresh-button"
                onClick={fetchStats}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh Metrics
              </button>

            </section>

            <div className="section-title">

              <div>
                <h3>Live Resource Metrics</h3>
                <p>Automatically refreshed every 5 seconds</p>
              </div>

              <span className={`connection ${error ? "offline" : ""}`}>

                {error ? (
                  <AlertCircle size={15} />
                ) : (
                  <CheckCircle2 size={15} />
                )}

                {error ? "Disconnected" : "Monitoring Active"}

              </span>

            </div>

            <section className="metrics-grid">

              {metrics.map(metric => (

                <MetricCard
                  key={metric.name}
                  {...metric}
                  loading={loading}
                />

              ))}

            </section>

            <section className="content-grid">

              <ResourceChart
                history={history}
                error={error}
              />

              <SystemInformation
                stats={stats}
                error={error}
              />

            </section>

            <section className="panel">

              <div className="panel-heading">

                <div>
                  <h3>Monitoring Information</h3>
                  <p>Current monitoring configuration</p>
                </div>

                <Monitor size={22} color="#38bdf8" />

              </div>

              <div className="system-detail">
                <span>Monitoring Status</span>

                <strong className={error ? "danger" : "success"}>
                  {error ? "Inactive" : "Active"}
                </strong>
              </div>

              <div className="system-detail">
                <span>Metrics Collection</span>
                <strong>Every 5 seconds</strong>
              </div>

              <div className="system-detail">
                <span>Chart Data Points</span>
                <strong>{history.length}</strong>
              </div>

              <div className="system-detail">
                <span>ML Detection</span>

                <strong>
                  {anomalyLoading
                    ? "Processing"
                    : anomaly
                      ? "Available"
                      : "Unavailable"}
                </strong>
              </div>

            </section>

          </div>

        ) : active === "Settings" ? (

          <section className="welcome">

            <div>

              <span className="eyebrow">
                ACCOUNT SETTINGS
              </span>

              <h2>Settings</h2>

              <p>Manage your OpsPilot AI account.</p>

              <div className="panel">

                <div className="system-detail">
                  <span>Name</span>
                  <strong>{user.name}</strong>
                </div>

                <div className="system-detail">
                  <span>Email</span>
                  <strong>{user.email}</strong>
                </div>

                <div className="system-detail">
                  <span>Account Status</span>
                  <strong className="success">Active</strong>
                </div>

              </div>

            </div>

          </section>

        ) : (

          <section className="welcome">

            <div>

              <span className="eyebrow">
                OPSPILOT AI WORKSPACE
              </span>

              <h2>{active}</h2>

              <p>
                This module will be implemented in the next development step.
              </p>

            </div>

          </section>

        )}

      </main>

    </div>
  );
}

export default App;

