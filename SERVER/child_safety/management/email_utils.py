import os
import resend


def send_email(to_email, subject, message):
    """
    Send an email using Resend's HTTP API.

    Returns True if the request succeeds.
    Returns False if the email could not be sent.
    """

    api_key = os.getenv("RESEND_API_KEY")

    if not api_key:
        print("ERROR: RESEND_API_KEY is not configured.")
        return False

    resend.api_key = api_key

    from_email = os.getenv(
        "DEFAULT_FROM_EMAIL",
        "onboarding@resend.dev"
    )

    try:
        params = {
            "from": from_email,
            "to": [to_email],
            "subject": subject,
            "text": message,
        }

        response = resend.Emails.send(params)

        print("Email sent successfully:", response)

        return True

    except Exception as e:
        print("Email sending failed:", str(e))
        return False