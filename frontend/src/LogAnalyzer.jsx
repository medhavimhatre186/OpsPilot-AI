
import { useState } from "react";

import {
  Upload,
  FileText,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  LoaderCircle,
  Trash2,
  BrainCircuit,
  Sparkles,
  ShieldCheck,
  Wrench,
  Search,
  Activity,
  ShieldAlert
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function LogAnalyzer({ token }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [aiResult, setAiResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiError, setAiError] = useState("");

  function selectFile(event) {
    const selected = event.target.files[0];

    if (!selected) return;

    setResult(null);
    setAiResult("");
    setError("");
    setAiError("");

    if (
      !selected.name.toLowerCase().endsWith(".log") &&
      !selected.name.toLowerCase().endsWith(".txt")
    ) {
      setError("Please select a .log or .txt file.");
      setFile(null);
      event.target.value = "";
      return;
    }

    if (selected.size > 2 * 1024 * 1024) {
      setError("File size must be under 2 MB.");
      setFile(null);
      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  // Handle API errors
  async function getErrorMessage(response) {
    let data = {};

    try {
      data = await response.json();
    } catch {
      // Response did not contain JSON
    }

    if (response.status === 401) {
      return "Your login session has expired. Please log out and log in again.";
    }

    if (response.status === 403) {
      return "You do not have permission to perform this action.";
    }

    return data.detail || "Something went wrong. Please try again.";
  }

  // Traditional log analysis
  async function analyzeFile() {
    if (!file) {
      setError("Please select a log file first.");
      return;
    }

    if (!token) {
      setError("Authentication token missing. Please log in again.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${API_URL}/api/analyze-logs`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setResult(data);

    } catch (err) {
      setError(err.message || "Unable to connect to backend.");

    } finally {
      setLoading(false);
    }
  }

  // Llama AI log analysis
  async function analyzeWithAI() {
    if (!file) {
      setAiError("Please select a log file first.");
      return;
    }

    if (!token) {
      setAiError("Authentication token missing. Please log in again.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiResult("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${API_URL}/api/ai-log-analysis`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      if (
        !data.analysis ||
        data.analysis === "Ollama is not running." ||
        data.analysis === "AI response timed out. Please try again."
      ) {
        throw new Error(
          data.analysis || "AI did not return an analysis."
        );
      }

      setAiResult(data.analysis);

    } catch (err) {
      setAiError(err.message || "Unable to connect to AI service.");

    } finally {
      setAiLoading(false);
    }
  }

  // Split AI response into named report sections
  function getAISections(response) {
    const sectionNames = [
      "EXECUTIVE SUMMARY",
      "ERROR AND WARNING DETECTION",
      "ROOT CAUSE ANALYSIS",
      "RECOMMENDED SOLUTIONS",
      "SEVERITY ASSESSMENT",
      "PREVENTION"
    ];

    const escapedNames = sectionNames.map(name =>
      name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );

    const sections = sectionNames.map(name => {
      const escapedName = name.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(
        `(?:^|\\n)\\s*(?:\\d+\\.\\s*)?${escapedName}\\s*:?\\s*([\\s\\S]*?)(?=\\n\\s*(?:\\d+\\.\\s*)?(?:${escapedNames.join("|")})\\s*:?|$)`,
        "i"
      );

      const match = response.match(regex);

      return {
        name,
        content: match ? match[1].trim() : ""
      };
    });

    return sections.filter(section => section.content);
  }

  const analysis = result?.analysis;
  const aiSections = aiResult ? getAISections(aiResult) : [];

  const sectionDetails = [
    {
      name: "EXECUTIVE SUMMARY",
      title: "Executive Summary",
      icon: Activity,
      className: "summary"
    },
    {
      name: "ERROR AND WARNING DETECTION",
      title: "Error & Warning Detection",
      icon: AlertTriangle,
      className: "detection"
    },
    {
      name: "ROOT CAUSE ANALYSIS",
      title: "Root Cause Analysis",
      icon: Search,
      className: "root-cause"
    },
    {
      name: "RECOMMENDED SOLUTIONS",
      title: "Recommended Solutions",
      icon: Wrench,
      className: "solutions"
    },
    {
      name: "SEVERITY ASSESSMENT",
      title: "Severity Assessment",
      icon: ShieldAlert,
      className: "severity-report"
    },
    {
      name: "PREVENTION",
      title: "Prevention & Monitoring",
      icon: ShieldCheck,
      className: "prevention"
    }
  ];

  function formatAIText(content) {
    return content
      .split("\n")
      .filter(line => line.trim())
      .map((line, index) => {
        const cleanLine = line.trim();

        return (
          <p key={index}>
            {cleanLine.replace(/^[-*]\s*/, "• ")}
          </p>
        );
      });
  }

  return (
    <div className="analyzer-page">

      <div className="analyzer-intro">
        <div>
          <span className="eyebrow">
            INTELLIGENT LOG INSIGHTS
          </span>

          <h2>AI Log Analyzer</h2>

          <p>
            Upload server logs, detect errors and use
            local AI to understand possible root causes.
          </p>
        </div>
      </div>

      <div className="upload-panel">

        <div className="upload-icon">
          <Upload size={28} />
        </div>

        <h3>Upload your log file</h3>

        <p>
          Supported formats: .log and .txt · Maximum size: 2 MB
        </p>

        <label className="upload-button">
          <Upload size={17} />
          Choose File

          <input
            type="file"
            accept=".log,.txt"
            onChange={selectFile}
            hidden
          />
        </label>

        {file && (
          <div className="selected-file">
            <FileText size={18} />

            <span>{file.name}</span>

            <button
              aria-label="Remove selected file"
              onClick={() => {
                setFile(null);
                setResult(null);
                setAiResult("");
                setError("");
                setAiError("");
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}

        <div className="analyzer-actions">

          <button
            className="analyze-button"
            onClick={analyzeFile}
            disabled={!file || loading || aiLoading}
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="spin" />
                Analyzing...
              </>
            ) : (
              <>
                <AlertCircle size={17} />
                Analyze Logs
              </>
            )}
          </button>

          <button
            className="ai-analyze-button"
            onClick={analyzeWithAI}
            disabled={!file || loading || aiLoading}
          >
            {aiLoading ? (
              <>
                <LoaderCircle size={17} className="spin" />
                AI Analyzing...
              </>
            ) : (
              <>
                <BrainCircuit size={17} />
                Analyze with Llama AI
              </>
            )}
          </button>

        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {aiError && (
          <div className="error-message">
            {aiError}
          </div>
        )}

      </div>

      {/* TRADITIONAL ANALYSIS RESULTS */}
      {analysis && (
        <div className="analysis-results">

          <div className="results-heading">
            <div>
              <h3>Log Analysis Results</h3>
              <p>File: {result.filename}</p>
            </div>

            <span className="completed-label">
              <CheckCircle2 size={15} />
              Completed
            </span>
          </div>

          <div className="result-cards">

            <div className="result-card">
              <AlertCircle color="#fb7185" size={23} />
              <h2>{analysis.error_count}</h2>
              <span>Errors</span>
            </div>

            <div className="result-card">
              <AlertTriangle color="#fbbf24" size={23} />
              <h2>{analysis.warning_count}</h2>
              <span>Warnings</span>
            </div>

            <div className="result-card">
              <Info color="#38bdf8" size={23} />
              <h2>{analysis.info_count}</h2>
              <span>Info messages</span>
            </div>

            <div className="result-card">
              <FileText color="#a78bfa" size={23} />
              <h2>{analysis.total_lines}</h2>
              <span>Total lines</span>
            </div>

          </div>

          <div className="findings-panel">
            <h3>Detected Log Events</h3>

            {analysis.findings.length === 0 ? (
              <p className="no-findings">
                No recognized log events were detected.
              </p>
            ) : (
              analysis.findings.map((item, index) => (
                <div className="finding-row" key={index}>

                  <span className="line-number">
                    Line {item.line}
                  </span>

                  <span
                    className={`severity ${item.level.toLowerCase()}`}
                  >
                    {item.level}
                  </span>

                  <p>{item.message}</p>

                </div>
              ))
            )}

          </div>

        </div>
      )}

      {/* AI ANALYSIS RESULTS */}
      {aiResult && (
        <div className="ai-results-panel">

          <div className="ai-results-heading">
            <div>
              <span className="eyebrow">
                POWERED BY LOCAL LLM
              </span>

              <h3>
                <BrainCircuit size={22} />
                AI Root Cause Analysis
              </h3>

              <p>
                Generated using Llama 3.2 through Ollama
              </p>
            </div>

            <Sparkles size={25} />
          </div>

          <div className="ai-report-grid">

            {aiSections.length > 0 ? (
              sectionDetails.map(section => {
                const matched = aiSections.find(
                  item => item.name === section.name
                );

                if (!matched) return null;

                const Icon = section.icon;

                return (
                  <div
                    className={`ai-report-card ${section.className}`}
                    key={section.name}
                  >
                    <div className="ai-report-card-heading">
                      <Icon size={21} />
                      <h4>{section.title}</h4>
                    </div>

                    <div className="ai-report-content">
                      {formatAIText(matched.content)}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="ai-report-card">
                <h4>AI Analysis</h4>
                <div className="ai-report-content">
                  {formatAIText(aiResult)}
                </div>
              </div>
            )}

          </div>

          <div className="ai-report-footer">
            <CheckCircle2 size={17} />
            Analysis generated by your local Llama 3.2 model.
          </div>

        </div>
      )}

    </div>
  );
}

export default LogAnalyzer;

