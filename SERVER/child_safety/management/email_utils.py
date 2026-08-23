import os
import requests


def send_email(to_email, subject, message):
    """
    Send an email using Brevo's HTTP API (formerly Sendinblue).

    Uses Brevo instead of raw SMTP because Render's free tier blocks
    outbound traffic on SMTP ports. Brevo's free tier only requires a
    single verified sender email (no custom domain needed), unlike
    Resend which restricts unverified-domain sending to your own inbox.

    Returns True if the request succeeds.
    Returns False if the email could not be sent.
    """

    api_key = os.getenv("BREVO_API_KEY")

    if not api_key:
        print("ERROR: BREVO_API_KEY is not configured.")
        return False

    from_email = os.getenv(
        "DEFAULT_FROM_EMAIL",
        "childsafety.alerts26@gmail.com"
    )

    from_name = os.getenv(
        "DEFAULT_FROM_NAME",
        "Child Safety Team"
    )

    try:
        response = requests.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={
                "accept": "application/json",
                "api-key": api_key,
                "content-type": "application/json",
            },
            json={
                "sender": {"name": from_name, "email": from_email},
                "to": [{"email": to_email}],
                "subject": subject,
                "textContent": message,
            },
            timeout=10,
        )

        if response.status_code in (200, 201):
            print("Email sent successfully:", response.json())
            return True

        print(
            "Email sending failed:",
            response.status_code,
            response.text,
        )
        return False

    except Exception as e:
        print("Email sending failed:", str(e))
        return False