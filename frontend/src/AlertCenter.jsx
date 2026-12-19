
import { useState } from "react";

import {
  Bell,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Check,
  X
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function AlertCenter({ alerts = [], onMarkRead, onClear, token }) {

  const [open, setOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const unreadCount = alerts.filter(
    alert => !alert.read
  ).length;


  // DELETE INDIVIDUAL ALERT
  async function deleteAlert(id) {

    if (!token) return;

    setDeletingId(id);

    try {

      const response = await fetch(
        `${API_URL}/api/alerts/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete alert");
      }

      // Refresh alerts from the parent
      window.dispatchEvent(
        new CustomEvent("opspilot-alert-deleted", {
          detail: { id }
        })
      );

    } catch (error) {

      console.error("Delete alert error:", error);
      alert("Unable to delete notification.");

    } finally {

      setDeletingId(null);
    }
  }


  return (

    <div className="alert-center">

      <button
        className="icon-button alert-bell"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        title="Notifications"
      >

        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}

      </button>


      {open && (

        <div className="alert-dropdown">

          <div className="alert-dropdown-header">

            <div>
              <h3>Notifications</h3>
              <p>
                {unreadCount} unread alerts
              </p>
            </div>

            <button
              className="alert-close"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>

          </div>


          <div className="alert-dropdown-actions">

            <button onClick={() => onMarkRead()}>
              <Check size={14} />
              Mark all read
            </button>

            <button onClick={onClear}>
              <Trash2 size={14} />
              Clear all
            </button>

          </div>


          <div className="alert-list">

            {alerts.length === 0 ? (

              <div className="alert-empty">

                <CheckCircle2 size={30} />

                <p>No notifications yet.</p>

                <small>
                  Your system is being monitored.
                </small>

              </div>

            ) : (

              alerts.map(alert => (

                <div
                  key={alert.id}
                  className={`alert-item ${
                    alert.read
                      ? "alert-read"
                      : "alert-unread"
                  }`}
                >

                  <div className="alert-item-icon">

                    {alert.severity === "critical" ? (

                      <AlertCircle
                        color="#ef4444"
                        size={20}
                      />

                    ) : (

                      <AlertTriangle
                        color="#f59e0b"
                        size={20}
                      />

                    )}

                  </div>


                  <div className="alert-item-content">

                    <strong>{alert.title}</strong>

                    <p>{alert.message}</p>

                    <small>
                      {alert.time
                        ? new Date(alert.time).toLocaleString()
                        : "Recently"}
                    </small>

                  </div>


                  {!alert.read && (

                    <button
                      className="alert-read-button"
                      title="Mark as read"
                      onClick={() => onMarkRead(alert.id)}
                    >
                      <Check size={15} />
                    </button>

                  )}


                  <button
                    className="alert-read-button"
                    title="Delete notification"
                    disabled={deletingId === alert.id}
                    onClick={() => deleteAlert(alert.id)}
                  >
                    {deletingId === alert.id
                      ? "..."
                      : <Trash2 size={15} />}
                  </button>

                </div>

              ))

            )}

          </div>


          <div className="alert-dropdown-footer">
            OpsPilot AI Monitoring System
          </div>

        </div>

      )}

    </div>

  );

}

export default AlertCenter;

