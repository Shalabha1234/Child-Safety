from rest_framework import serializers
from django.contrib.auth.models import User
from .models import *
from django.contrib.auth import authenticate

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "username", "password", "first_name", "email",
            "phone", "address","dob"
        ]
        extra_kwargs = {
            "password": {"write_only": True}
        }

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class HardwareSerializer(serializers.ModelSerializer):
    # This pulls the first_name from the user object linked to the hardware
    user_name = serializers.ReadOnlyField(source='user.first_name')

    class Meta:
        model = Hardware
        fields = ["id", "hardware_id", "device_name", "is_assigned", "user", "user_name"]

class UserViewSerializer(serializers.ModelSerializer):
    hardwares = HardwareSerializer(many=True, read_only=True)
    
    class Meta:
        model = User
        fields = ["id", "first_name", "email", "phone", "address", "dob", "hardwares"]
        
class CustomAuthTokenSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')

        user = authenticate(username=username, password=password)
        if not user:
            raise serializers.ValidationError("Invalid username or password")
        if not user.is_active:
            raise serializers.ValidationError("User account is disabled")
        attrs['user'] = user
        return attrs


class ChangePasswordRequestSerializer(serializers.Serializer):
    old_password = serializers.CharField()


class ChangePasswordConfirmSerializer(serializers.Serializer):
    otp = serializers.CharField()
    new_password = serializers.CharField()
    confirm_password = serializers.CharField()

    def validate(self, data):
        if data["new_password"] != data["confirm_password"]:
            raise serializers.ValidationError("Passwords do not match")
        return data


class ForgotPasswordRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

class ForgotPasswordConfirmSerializer(serializers.Serializer):
    otp = serializers.CharField()
    new_password = serializers.CharField()
    confirm_password = serializers.CharField()

    def validate(self, data):
        if data["new_password"] != data["confirm_password"]:
            raise serializers.ValidationError("Passwords do not match")
        return data


class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField()
    new_password = serializers.CharField()


class AlertSerializer(serializers.ModelSerializer):
    zone_name = serializers.SerializerMethodField()

    class Meta:
        model = Alert
        fields = [
            "id",
            "event_type",
            "zone_name",
            "latitude",
            "longitude",
            "temperature",
            "created_at",
            "is_read"
        ]

    def get_zone_name(self, obj):
        if obj.zone_name_snapshot:
            return obj.zone_name_snapshot
        if obj.zone:
            return obj.zone.name
        return "Unknown Zone"


    

class SafeZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = SafeZone
        fields = "__all__"


class SystemThresholdSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemThreshold
        fields = ["id", "min_temperature", "max_temperature", "created_at"]