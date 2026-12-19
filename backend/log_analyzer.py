
import re

def analyze_logs(content):

    lines = content.splitlines()

    results = {
        "total_lines": len(lines),
        "error_count": 0,
        "warning_count": 0,
        "info_count": 0,
        "findings": []
    }

    for line_number, line in enumerate(lines, start=1):

        text = line.strip()

        if not text:
            continue

        upper_text = text.upper()

        if re.search(r"\b(ERROR|FATAL|CRITICAL|EXCEPTION)\b", upper_text):
            level = "ERROR"
            results["error_count"] += 1

        elif re.search(r"\b(WARNING|WARN)\b", upper_text):
            level = "WARNING"
            results["warning_count"] += 1

        elif re.search(r"\b(INFO|DEBUG)\b", upper_text):
            level = "INFO"
            results["info_count"] += 1

        else:
            level = "OTHER"

        if level != "OTHER":
            results["findings"].append({
                "line": line_number,
                "level": level,
                "message": text
            })

    results["total_findings"] = len(results["findings"])

    return results
