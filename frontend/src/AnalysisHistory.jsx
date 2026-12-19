
import { useEffect, useState } from "react";

import {
  History,
  FileText,
  BrainCircuit,
  Trash2,
  Eye,
  X,
  RefreshCw,
  Clock,
  AlertCircle
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function AnalysisHistory({ token }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  async function fetchHistory() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/analysis-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Session expired. Please log in again."
            : "Unable to load analysis history."
        );
      }

      const result = await response.json();
      setHistory(result.history || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteReport(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/api/analysis-history/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete this report.");
      }

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }

    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (token) {
      fetchHistory();
    } else {
      setError("Please log in to view analysis history.");
      setLoading(false);
    }
  }, [token]);

  function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString();
  }

  return (
    <div className="analysis-history-page">

      <div className="history-header">
        <div>
          <h2>
            <History size={25} />
            Analysis History
          </h2>
          <p>View and manage your previous log analysis reports.</p>
        </div>

        <button
          className="history-refresh"
          onClick={fetchHistory}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="history-summary">
        <History size={22} />
        <div>
          <strong>{history.length}</strong>
          <span>Total saved reports</span>
        </div>
      </div>

      {loading && (
        <p>Loading your analysis history...</p>
      )}

      {error && (
        <div className="history-error">
          <AlertCircle size={18} />
          {error}
          <button onClick={fetchHistory}>Retry</button>
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="history-empty">
          <FileText size={42} />
          <h3>No analysis history yet</h3>
          <p>
            Your previous log analysis reports will appear here.
          </p>
        </div>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="history-list">

          {history.map((item) => (
            <div className="history-card" key={item.id}>

              <div className="history-card-icon">
                {item.analysis_type === "ai" ? (
                  <BrainCircuit size={23} />
                ) : (
                  <FileText size={23} />
                )}
              </div>

              <div className="history-card-content">

                <h3>{item.filename}</h3>

                <span className="history-type">
                  {item.analysis_type === "ai"
                    ? "AI Log Analysis · Llama 3.2"
                    : "Traditional Log Analysis"}
                </span>

                <span className="history-date">
                  <Clock size={14} />
                  {formatDate(item.created_at)}
                </span>

              </div>

              <div className="history-actions">

                <button
                  title="View report"
                  onClick={() => setSelectedReport(item)}
                >
                  <Eye size={17} />
                </button>

                <button
                  title="Delete report"
                  onClick={() => deleteReport(item.id)}
                >
                  <Trash2 size={17} />
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

      {selectedReport && (
        <div className="history-modal-overlay">

          <div className="history-modal">

            <div className="history-modal-header">
              <div>
                <h3>{selectedReport.filename}</h3>
                <p>
                  {selectedReport.analysis_type === "ai"
                    ? "AI Analysis Report"
                    : "Traditional Analysis Report"}
                </p>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="history-modal-content">
              <pre>
                {selectedReport.analysis_type === "traditional"
                  ? (() => {
                      try {
                        return JSON.stringify(
                          JSON.parse(selectedReport.result),
                          null,
                          2
                        );
                      } catch {
                        return selectedReport.result;
                      }
                    })()
                  : selectedReport.result}
              </pre>
            </div>

            <div className="history-modal-footer">
              <span>
                {formatDate(selectedReport.created_at)}
              </span>

              <button
                onClick={() => setSelectedReport(null)}
              >
                Close Report
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default AnalysisHistory;

