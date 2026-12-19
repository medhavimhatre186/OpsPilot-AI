
import numpy as np
from sklearn.ensemble import IsolationForest

# Generate sample normal system metrics for initial model training.
# These are simulated baseline values, not real user monitoring history.

def generate_training_data():
    np.random.seed(42)

    cpu = np.random.normal(35, 15, 500)
    memory = np.random.normal(50, 12, 500)
    disk = np.random.normal(45, 15, 500)

    data = np.column_stack((cpu, memory, disk))

    # Keep all metrics within the 0–100% range.
    data = np.clip(data, 0, 100)

    return data


# Create and train the Isolation Forest model.
training_data = generate_training_data()

model = IsolationForest(
    n_estimators=100,
    contamination=0.05,
    random_state=42
)

model.fit(training_data)


def detect_anomaly(cpu_usage, memory_usage, disk_usage):

    metrics = np.array([[
        cpu_usage,
        memory_usage,
        disk_usage
    ]])

    prediction = model.predict(metrics)[0]

    anomaly_score = model.decision_function(metrics)[0]

    if prediction == -1:
        status = "Anomaly"
        message = "Unusual system resource usage detected."
    else:
        status = "Normal"
        message = "System resource usage appears normal."

    return {
        "status": status,
        "is_anomaly": bool(prediction == -1),
        "anomaly_score": round(float(anomaly_score), 4),
        "message": message,
        "metrics": {
            "cpu_usage": round(float(cpu_usage), 2),
            "memory_usage": round(float(memory_usage), 2),
            "disk_usage": round(float(disk_usage), 2)
        }
    }
