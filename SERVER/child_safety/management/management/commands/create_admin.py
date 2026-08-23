import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    """
    Creates (or promotes) a superuser from environment variables.

    Reads DJANGO_SUPERUSER_USERNAME / DJANGO_SUPERUSER_EMAIL /
    DJANGO_SUPERUSER_PASSWORD. Safe to run on every deploy: if the
    user already exists it just updates the password and admin
    flags instead of failing, so it can safely live in a Pre-Deploy
    Command on Render's free tier (no shell access there).
    """

    help = "Create or update a superuser from DJANGO_SUPERUSER_* env vars."

    def handle(self, *args, **options):
        User = get_user_model()

        username = os.getenv("DJANGO_SUPERUSER_USERNAME")
        email = os.getenv("DJANGO_SUPERUSER_EMAIL", "")
        password = os.getenv("DJANGO_SUPERUSER_PASSWORD")

        if not username or not password:
            self.stdout.write(
                "DJANGO_SUPERUSER_USERNAME / DJANGO_SUPERUSER_PASSWORD "
                "not set - skipping admin creation."
            )
            return

        user, created = User.objects.get_or_create(
            username=username,
            defaults={"email": email},
        )

        user.email = email or user.email
        user.is_staff = True
        user.is_superuser = True
        user.set_password(password)
        user.save()

        if created:
            self.stdout.write(
                self.style.SUCCESS(f"Created superuser '{username}'.")
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Updated existing user '{username}' to superuser "
                    "and reset password."
                )
            )