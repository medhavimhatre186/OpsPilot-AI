
import { useEffect, useState } from "react";

import {
  BrainCircuit,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  Activity
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Troubleshooting({ token }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchRecommendations() {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error(
          "Authentication token missing. Please log in again."
        );
      }

      const response = await fetch(
        `${API_URL}/api/troubleshooting`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        throw new Error(
          "Your login session has expired. Please log in again."
        );
      }

      if (response.status === 403) {
        throw new Error(
          "You do not have permission to access this feature."
        );
      }

      if (!response.ok) {
        throw new Error(
          "Unable to fetch troubleshooting data."
        );
      }

      const result = await response.json();
      setData(result);

    } catch (err) {
      console.error("Troubleshooting error:", err);
      setError(err.message);
      setData(null);

    } finally {
      setLoading(false);
    }
  }

  // Fetch recommendations after authentication
  useEffect(() => {
    if (token) {
      fetchRecommendations();
    } else {
      setError("Authentication token missing. Please log in again.");
      setLoading(false);
    }
  }, [token]);

  return (
    <div className="troubleshooting-page">

      {/* HEADER */}
      <div className="troubleshooting-header">

        <div>
          <h2>
            <BrainCircuit size={25} />
            AI Troubleshooting Assistant
          </h2>

          <p>
            System diagnostics and recommendations
          </p>
        </div>

        <button
          className="troubleshoot-refresh"
          onClick={fetchRecommendations}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "spin" : ""}
          />
          Refresh Analysis
        </button>

      </div>

      {/* LOADING */}
      {loading && (
        <p>Analysing system metrics...</p>
      )}

      {/* ERROR */}
      {error && (
        <div className="troubleshoot-error">
          {error}

          <button
            onClick={fetchRecommendations}
            disabled={loading}
          >
            Retry
          </button>
        </div>
      )}

      {/* RESULTS */}
      {data && !loading && !error && (
        <>

          {/* DIAGNOSTIC STATUS */}
          <div
            className={`diagnostic-status ${
              data.issues?.length > 0
                ? "diagnostic-warning"
                : "diagnostic-healthy"
            }`}
          >

            {data.issues?.length > 0 ? (
              <AlertTriangle size={25} />
            ) : (
              <CheckCircle2 size={25} />
            )}

            <div>
              <strong>{data.status}</strong>

              <p>
                {data.issues?.length > 0
                  ? "Potential system resource issues detected."
                  : "Your system resources look healthy."}
              </p>
            </div>

          </div>

          {/* SYSTEM METRICS */}
          <div className="diagnostic-metrics">

            {[
              ["CPU Usage", data.metrics?.cpu_usage],
              ["Memory Usage", data.metrics?.memory_usage],
              ["Disk Usage", data.metrics?.disk_usage]
            ].map(([name, value]) => (
              <div key={name}>

                <Activity size={18} />

                <span>{name}</span>

                <strong>
                  {value !== undefined ? `${value}%` : "--"}
                </strong>

              </div>
            ))}

          </div>

          {/* DETECTED ISSUES */}
          <div className="diagnostic-issues">

            <h3>Detected Issues</h3>

            {!data.issues || data.issues.length === 0 ? (
              <p>No critical issues detected.</p>
            ) : (
              data.issues.map((issue, index) => (
                <div className="issue-item" key={index}>
                  <AlertTriangle size={17} />
                  {issue}
                </div>
              ))
            )}

          </div>

          {/* RECOMMENDATIONS */}
          <div className="recommendation-section">

            <h3>
              <Lightbulb size={20} />
              Recommended Actions
            </h3>

            {data.recommendations?.length > 0 ? (
              data.recommendations.map((item, index) => (
                <div
                  className="recommendation-card"
                  key={index}
                >

                  <h4>{item.issue}</h4>

                  <p>
                    <strong>Possible cause:</strong>{" "}
                    {item.possible_cause}
                  </p>

                  <p>
                    <strong>Suggested solution:</strong>{" "}
                    {item.solution}
                  </p>

                </div>
              ))
            ) : (
              <p>No additional recommendations at this time.</p>
            )}

          </div>

        </>
      )}

    </div>
  );
}

export default Troubleshooting;

