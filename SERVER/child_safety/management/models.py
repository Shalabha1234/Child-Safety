from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta

class User(AbstractUser):
    phone = models.CharField(max_length=15,null=True,blank=True)
    address = models.TextField(null=True,blank=True)
    dob = models.DateField(null=True,blank=True)


class OTP(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_expired(self):
        return timezone.now() > self.created_at + timedelta(minutes=5)

class Hardware(models.Model):
    hardware_id = models.CharField(max_length=100, unique=True)
    device_name = models.CharField(max_length=100, null=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="hardwares")
    is_assigned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    current_zone = models.ForeignKey("SafeZone", on_delete=models.SET_NULL, null=True, blank=True)
    is_outside = models.BooleanField(default=False)

    def __str__(self):
        return self.hardware_id


class SafeZone(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="safezones")
    name = models.CharField(max_length=100,null=True, blank=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    radius = models.FloatField()  # meters
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.user.username}"


class Location(models.Model):
    EMERGENCY_STATUS = [
        ("alert", "alert"),
        ("safe", "safe"),
    ]
    hardware = models.ForeignKey(Hardware, on_delete=models.CASCADE, related_name="locations")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    temperature = models.FloatField(null=True, blank=True)
    emergency = models.CharField(max_length=10,choices=EMERGENCY_STATUS,default="safe",null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Alert(models.Model):
    EVENT_TYPES = (
        ("ENTER", "Entered Zone"),
        ("EXIT", "Exited Zone"),
        ("SOS","Sos")
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="alerts")
    hardware = models.ForeignKey(Hardware, on_delete=models.CASCADE,null=True, blank=True)
    zone = models.ForeignKey(SafeZone, on_delete=models.SET_NULL, null=True, blank=True)
    zone_name_snapshot = models.CharField(max_length=100, null=True, blank=True)

    event_type = models.CharField(max_length=20, choices=EVENT_TYPES,default="EXIT")

    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    temperature = models.FloatField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.username} - {self.event_type}"
    
class SystemThreshold(models.Model):
    min_temperature = models.FloatField(default=35.0)
    max_temperature = models.FloatField(default=38.0)
    created_at = models.DateTimeField(auto_now_add=True)