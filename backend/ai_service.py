
import os
import requests

# Select AI provider: ollama (local) or openai (cloud)
AI_PROVIDER = os.getenv("AI_PROVIDER", "ollama").lower()

# Local Ollama configuration
OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://localhost:11434/api/generate"
)

MODEL_NAME = os.getenv("AI_MODEL", "llama3.2:latest")


def generate_ai_response(prompt):

    try:

        # =================================
        # LOCAL OLLAMA
        # =================================

        if AI_PROVIDER == "ollama":

            response = requests.post(
                OLLAMA_URL,
                json={
                    "model": MODEL_NAME,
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

        # =================================
        # CLOUD OPENAI-COMPATIBLE API
        # =================================

        elif AI_PROVIDER == "openai":

            api_key = os.getenv("AI_API_KEY")

            if not api_key:
                raise RuntimeError("AI_API_KEY is not configured.")

            base_url = os.getenv(
                "AI_BASE_URL",
                "https://api.openai.com/v1"
            )

            model = os.getenv(
                "AI_MODEL",
                "gpt-4o-mini"
            )

            response = requests.post(
                f"{base_url.rstrip('/')}/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "temperature": 0.3
                },
                timeout=120
            )

            response.raise_for_status()

            result = response.json()

            return result["choices"][0]["message"]["content"]

        else:
            raise ValueError(
                f"Unsupported AI provider: {AI_PROVIDER}"
            )

    except requests.exceptions.Timeout:
        raise RuntimeError("AI response timed out.")

    except requests.exceptions.RequestException as error:
        raise RuntimeError(f"AI service error: {error}")
