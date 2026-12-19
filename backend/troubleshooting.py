
def generate_recommendations(cpu, memory, disk):
    recommendations = []
    issues = []

    # CPU analysis
    if cpu >= 85:
        issues.append("High CPU usage")
        recommendations.append({
            "issue": "High CPU Usage",
            "possible_cause": "A resource-intensive application or background process may be running.",
            "solution": "Check Task Manager, identify processes using high CPU, and close unnecessary applications."
        })
    elif cpu >= 70:
        issues.append("Elevated CPU usage")

    # Memory analysis
    if memory >= 85:
        issues.append("High memory usage")
        recommendations.append({
            "issue": "High Memory Usage",
            "possible_cause": "Multiple applications or memory-intensive processes may be consuming RAM.",
            "solution": "Close unused applications, check memory usage in Task Manager, and consider reducing startup applications."
        })
    elif memory >= 70:
        issues.append("Elevated memory usage")

    # Disk analysis
    if disk >= 90:
        issues.append("Critical disk usage")
        recommendations.append({
            "issue": "High Disk Usage",
            "possible_cause": "The storage drive is nearly full.",
            "solution": "Remove unnecessary files, clear temporary files, and review large folders."
        })
    elif disk >= 80:
        issues.append("Elevated disk usage")

    if not recommendations:
        recommendations.append({
            "issue": "System Healthy",
            "possible_cause": "No critical resource usage detected.",
            "solution": "Continue monitoring CPU, memory and disk usage."
        })

    return {
        "status": "Issues Detected" if issues else "Healthy",
        "issues": issues,
        "recommendations": recommendations,
        "metrics": {
            "cpu_usage": round(float(cpu), 2),
            "memory_usage": round(float(memory), 2),
            "disk_usage": round(float(disk), 2)
        }
    }
