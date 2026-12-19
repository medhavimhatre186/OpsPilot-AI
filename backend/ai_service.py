
import os
import requests

# Select provider: ollama (local) or gemini (cloud)
AI_PROVIDER = os.getenv("AI_PROVIDER", "ollama").lower()

# Local Ollama configuration
OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://localhost:11434/api/generate"
)

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL",
    "llama3.2:latest"
)

# Google Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-2.5-flash"
)

GEMINI_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/"
    f"models/{GEMINI_MODEL}:generateContent"
)


def generate_ai_response(prompt):

    try:

        # LOCAL OLLAMA
        if AI_PROVIDER == "ollama":

            response = requests.post(
                OLLAMA_URL,
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False
                },
                timeout=300
            )

            response.raise_for_status()

            result = response.json()

            return result.get(
                "response",
                "AI could not generate a response."
            )

        # CLOUD GEMINI
        elif AI_PROVIDER == "gemini":

            if not GEMINI_API_KEY:
                raise RuntimeError(
                    "GEMINI_API_KEY is not configured."
                )

            response = requests.post(
                GEMINI_URL,
                headers={
                    "x-goog-api-key": GEMINI_API_KEY,
                    "Content-Type": "application/json"
                },
                json={
                    "contents": [
                        {
                            "parts": [
                                {"text": prompt}
                            ]
                        }
                    ],
                    "generationConfig": {
                        "temperature": 0.3
                    }
                },
                timeout=120
            )

            response.raise_for_status()

            result = response.json()

            candidates = result.get("candidates", [])

            if not candidates:
                raise RuntimeError(
                    "Gemini did not return a response."
                )

            parts = candidates[0].get(
                "content", {}
            ).get("parts", [])

            answer = "\n".join(
                part["text"]
                for part in parts
                if "text" in part
            )

            if not answer:
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            return answer

        else:
            raise ValueError(
                f"Unsupported AI provider: {AI_PROVIDER}"
            )

    except requests.exceptions.Timeout:
        raise RuntimeError("AI response timed out.")

    except requests.exceptions.RequestException as error:
        raise RuntimeError(
            f"AI service error: {error}"
        )
