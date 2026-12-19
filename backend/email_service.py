
import os

import aiosmtplib

from dotenv import load_dotenv
from email.message import EmailMessage


# Load environment variables
load_dotenv()


# Gmail SMTP configuration
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))

SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)


async def send_password_reset_email(
    recipient_email: str,
    reset_token: str
):

    if not SMTP_EMAIL or not SMTP_PASSWORD:
        raise RuntimeError(
            "Gmail SMTP credentials are missing from .env"
        )

    reset_link = (
        f"{FRONTEND_URL}/reset-password"
        f"?token={reset_token}"
    )

    message = EmailMessage()

    message["Subject"] = "OpsPilot AI - Password Reset"
    message["From"] = SMTP_EMAIL
    message["To"] = recipient_email

    message.set_content(
        f"""
Hello,

We received a request to reset your OpsPilot AI password.

Click the link below to reset your password:

{reset_link}

This link expires in 15 minutes.

If you did not request this password reset,
you can safely ignore this email.

Regards,
OpsPilot AI Team
"""
    )

    await aiosmtplib.send(
        message,
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        start_tls=True,
        username=SMTP_EMAIL,
        password=SMTP_PASSWORD
    )

    return True
