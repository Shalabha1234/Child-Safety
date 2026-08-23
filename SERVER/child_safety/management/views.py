from rest_framework.response import Response
from rest_framework import status, permissions, authentication
from rest_framework.views import APIView
from .serializers import *
from .models import *
from django.shortcuts import get_object_or_404
from django.core.mail import send_mail
from django.conf import settings
from .utils import generate_otp, calculate_distance


# ============================================================
# LOGIN
# ============================================================

class CustomAuthToken(APIView):
    serializer_class = CustomAuthTokenSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        token, _ = Token.objects.get_or_create(user=user)

        data = {
            "token": token.key,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_superuser": user.is_superuser,
            },
        }

        return Response(data)


# ============================================================
# CHILD REGISTRATION
# ============================================================

class ChildView(APIView):

    def post(self, request):
        serializer = UserSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()

            # IMPORTANT:
            # Do not send registration email here.
            # Gmail SMTP was causing the Render request to fail
            # with HTTP 500.

            return Response(
                data="Successfully Registered",
                status=status.HTTP_201_CREATED
            )

        return Response(
            data=serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def get(self, request):
        childs = User.objects.filter(is_superuser=False)

        serializer = UserViewSerializer(
            childs,
            many=True
        )

        return Response(data=serializer.data)


# ============================================================
# CHILD PROFILE
# ============================================================

class ChildDetailsView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request, *args, **kwargs):
        user = request.user

        serializer = UserViewSerializer(user)

        return Response(data=serializer.data)

    def put(self, request, *args, **kwargs):
        user = request.user

        user_serializer = UserSerializer(
            user,
            data=request.data,
            partial=True
        )

        if user_serializer.is_valid():
            user_serializer.save()

            return Response(
                data="data updated"
            )

        return Response(
            data=user_serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, *args, **kwargs):
        user = request.user

        user.delete()

        return Response(
            data="Account deleted successfully",
            status=status.HTTP_200_OK
        )


# ============================================================
# CHANGE PASSWORD - REQUEST OTP
# ============================================================

class ChangePasswordRequestOTPView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):
        serializer = ChangePasswordRequestSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        user = request.user

        old_password = serializer.validated_data["old_password"]

        if not user.check_password(old_password):
            return Response(
                {"error": "Old password is incorrect"},
                status=400
            )

        otp = generate_otp()

        OTP.objects.create(
            user=user,
            otp=otp
        )

        send_mail(
            "OTP for Password Change",
            f"Your OTP is {otp}. Valid for 5 minutes.",
            settings.EMAIL_HOST_USER,
            [user.email],
            fail_silently=True,
        )

        return Response(
            {"message": "OTP sent to email"}
        )


# ============================================================
# CHANGE PASSWORD - CONFIRM OTP
# ============================================================

class ChangePasswordConfirmView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):
        serializer = ChangePasswordConfirmSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        user = request.user

        otp = serializer.validated_data["otp"]
        new_password = serializer.validated_data["new_password"]

        otp_obj = OTP.objects.filter(
            user=user,
            otp=otp
        ).last()

        if not otp_obj or otp_obj.is_expired():
            return Response(
                {"error": "Invalid or expired OTP"},
                status=400
            )

        user.set_password(new_password)
        user.save()

        otp_obj.delete()

        send_mail(
            "Password Changed Successfully",
            "Your password has been updated successfully.",
            settings.EMAIL_HOST_USER,
            [user.email],
            fail_silently=True,
        )

        return Response(
            {"message": "Password changed successfully"}
        )


# ============================================================
# FORGOT PASSWORD - REQUEST OTP
# ============================================================

class ForgotPasswordRequestView(APIView):

    def post(self, request):
        serializer = ForgotPasswordRequestSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        user = get_object_or_404(
            User,
            email=email
        )

        otp = generate_otp()

        OTP.objects.create(
            user=user,
            otp=otp
        )

        send_mail(
            "OTP for Password Reset",
            f"Your OTP is {otp}. Valid for 5 minutes.",
            settings.EMAIL_HOST_USER,
            [email],
            fail_silently=True,
        )

        return Response(
            {"message": "OTP sent to email"}
        )


# ============================================================
# FORGOT PASSWORD - CONFIRM OTP
# ============================================================

class ForgotPasswordConfirmView(APIView):

    def post(self, request):
        serializer = ForgotPasswordConfirmSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        otp = serializer.validated_data["otp"]
        new_password = serializer.validated_data["new_password"]

        otp_obj = OTP.objects.filter(
            otp=otp
        ).last()

        if not otp_obj or otp_obj.is_expired():
            return Response(
                {"error": "Invalid or expired OTP"},
                status=400
            )

        user = otp_obj.user

        user.set_password(new_password)
        user.save()

        otp_obj.delete()

        send_mail(
            "Password Reset Successful",
            "Your password has been reset successfully.",
            settings.EMAIL_HOST_USER,
            [email],
            fail_silently=True,
        )

        return Response(
            {"message": "Password reset successful"}
        )


# ============================================================
# ADMIN - CHILDREN
# ============================================================

class AdminChildsView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):
        childs = User.objects.filter(
            is_superuser=False
        )

        serializer = UserViewSerializer(
            childs,
            many=True
        )

        return Response(
            data=serializer.data
        )


# ============================================================
# ADMIN - HARDWARE
# ============================================================

class AdminHardwareView(APIView):

    permission_classes = [permissions.IsAdminUser]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):
        serializer = HardwareSerializer(
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {"message": "Hardware added successfully"},
                status=201
            )

        return Response(
            serializer.errors,
            status=400
        )

    def get(self, request):
        hardwares = Hardware.objects.all().order_by(
            "-created_at"
        )

        serializer = HardwareSerializer(
            hardwares,
            many=True
        )

        return Response(
            serializer.data
        )

    def delete(self, request, id):
        hardware = get_object_or_404(
            Hardware,
            id=id
        )

        hardware.delete()

        return Response(
            data="Hardware deleted",
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN - SEARCH STUDENT
# ============================================================

class AdminSearchStudentView(APIView):

    permission_classes = [permissions.IsAdminUser]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):
        email = request.data.get("email")
        phone = request.data.get("phone")

        if not email and not phone:
            return Response(
                {"error": "Provide email or phone"},
                status=400
            )

        user = None

        if email:
            user = User.objects.filter(
                email=email
            ).first()

        elif phone:
            user = User.objects.filter(
                phone=phone
            ).first()

        if not user:
            return Response(
                {"error": "Student not found"},
                status=404
            )

        serializer = UserViewSerializer(user)

        return Response(
            serializer.data
        )


# ============================================================
# ADMIN - AVAILABLE HARDWARE
# ============================================================

class AvailableHardwareView(APIView):

    permission_classes = [permissions.IsAdminUser]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):
        hardwares = Hardware.objects.filter(
            is_assigned=False
        )

        serializer = HardwareSerializer(
            hardwares,
            many=True
        )

        return Response(
            serializer.data
        )


# ============================================================
# ADMIN - ASSIGN HARDWARE
# ============================================================

class AssignHardwareView(APIView):

    permission_classes = [permissions.IsAdminUser]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):
        user_id = request.data.get("user_id")
        hardware_id = request.data.get("hardware_id")

        user = get_object_or_404(
            User,
            id=user_id
        )

        hardware = get_object_or_404(
            Hardware,
            hardware_id=hardware_id
        )

        if hardware.is_assigned:
            return Response(
                {"error": "Hardware already assigned"},
                status=400
            )

        hardware.user = user
        hardware.is_assigned = True

        hardware.save()

        return Response(
            {"message": "Hardware assigned successfully"}
        )


# ============================================================
# ADMIN - UNASSIGN HARDWARE
# ============================================================

class UnassignHardwareView(APIView):

    permission_classes = [permissions.IsAdminUser]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):
        hardware_id = request.data.get("hardware_id")

        hardware = get_object_or_404(
            Hardware,
            hardware_id=hardware_id
        )

        if not hardware.is_assigned:
            return Response(
                {"error": "Hardware is not assigned"},
                status=400
            )

        hardware.user = None
        hardware.is_assigned = False

        hardware.save()

        return Response(
            {"message": "Hardware unassigned successfully"}
        )


# ============================================================
# MY HARDWARE
# ============================================================

class MyHardwareView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):
        user_hardware = Hardware.objects.filter(
            user=request.user
        )

        serializer = HardwareSerializer(
            user_hardware,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# SAFE ZONES
# ============================================================

class SetSafeZoneView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):

        name = request.data.get("name")

        latitude = float(
            request.data.get("latitude")
        )

        longitude = float(
            request.data.get("longitude")
        )

        radius = float(
            request.data.get("radius")
        )

        SafeZone.objects.create(
            user=request.user,
            name=name,
            latitude=latitude,
            longitude=longitude,
            radius=radius
        )

        return Response(
            {"message": "Safe zone added successfully"}
        )

    def get(self, request):

        safezones = SafeZone.objects.filter(
            user=request.user
        )

        serializer = SafeZoneSerializer(
            safezones,
            many=True
        )

        return Response(
            serializer.data
        )

    def put(self, request, id):

        try:
            zone = SafeZone.objects.get(
                id=id,
                user=request.user
            )

        except SafeZone.DoesNotExist:
            return Response(
                {"error": "Safe zone not found"},
                status=404
            )

        zone.name = request.data.get(
            "name",
            zone.name
        )

        zone.latitude = request.data.get(
            "latitude",
            zone.latitude
        )

        zone.longitude = request.data.get(
            "longitude",
            zone.longitude
        )

        zone.radius = request.data.get(
            "radius",
            zone.radius
        )

        zone.save()

        return Response(
            {"message": "Safe zone updated successfully"}
        )

    def delete(self, request, id):

        try:
            zone = SafeZone.objects.get(
                id=id,
                user=request.user
            )

        except SafeZone.DoesNotExist:
            return Response(
                {"error": "Safe zone not found"},
                status=404
            )

        zone.delete()

        return Response(
            {"message": "Safe zone deleted successfully"}
        )


# ============================================================
# ADMIN - CHILD SAFE ZONES
# ============================================================

class AdminChildSafeZonesView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request, id):

        try:
            child = User.objects.get(
                id=id
            )

        except User.DoesNotExist:
            return Response(
                {"error": "Child not found"},
                status=404
            )

        safezones = SafeZone.objects.filter(
            user=child
        )

        serializer = SafeZoneSerializer(
            safezones,
            many=True
        )

        return Response(
            serializer.data
        )


# ============================================================
# LIVE DATA FROM HARDWARE
# ============================================================

class LiveDataReceiveView(APIView):

    def post(self, request):

        hardware_id = request.data.get(
            "hardware_id"
        )

        latitude = float(
            request.data.get("latitude")
        )

        longitude = float(
            request.data.get("longitude")
        )

        temperature = float(
            request.data.get("temperature")
        )

        emergency_status = request.data.get(
            "emergency",
            "safe"
        )

        hardware = get_object_or_404(
            Hardware,
            hardware_id=hardware_id
        )

        user = hardware.user

        if not user:
            return Response(
                {"error": "Hardware not assigned"},
                status=400
            )

        Location.objects.create(
            hardware=hardware,
            latitude=latitude,
            longitude=longitude,
            temperature=temperature,
            emergency=emergency_status
        )

        threshold = SystemThreshold.objects.last()

        if threshold:

            if (
                temperature > threshold.max_temperature
                or temperature < threshold.min_temperature
            ):

                Alert.objects.create(
                    user=user,
                    hardware=hardware,
                    zone=None,
                    zone_name_snapshot="Temperature Alert",
                    event_type="SOS",
                    latitude=latitude,
                    longitude=longitude,
                    temperature=temperature
                )

        if emergency_status == "alert":

            Alert.objects.create(
                user=user,
                hardware=hardware,
                zone=None,
                zone_name_snapshot="Emergency Button Pressed",
                event_type="SOS",
                latitude=latitude,
                longitude=longitude,
                temperature=temperature
            )

        safe_zones = SafeZone.objects.filter(
            user=user
        )

        inside_zone = None

        for zone in safe_zones:

            distance = calculate_distance(
                latitude,
                longitude,
                zone.latitude,
                zone.longitude
            )

            if distance <= zone.radius:
                inside_zone = zone
                break

        if inside_zone:

            if hardware.is_outside:

                Alert.objects.create(
                    user=user,
                    hardware=hardware,
                    zone=inside_zone,
                    zone_name_snapshot=inside_zone.name,
                    event_type="ENTER",
                    latitude=latitude,
                    longitude=longitude,
                    temperature=temperature
                )

            hardware.current_zone = inside_zone
            hardware.is_outside = False

            hardware.save()

        else:

            if not hardware.is_outside:

                Alert.objects.create(
                    user=user,
                    hardware=hardware,
                    zone=hardware.current_zone,
                    zone_name_snapshot=(
                        hardware.current_zone.name
                        if hardware.current_zone
                        else None
                    ),
                    event_type="EXIT",
                    latitude=latitude,
                    longitude=longitude,
                    temperature=temperature
                )

            hardware.current_zone = None
            hardware.is_outside = True

            hardware.save()

        return Response(
            {"message": "Live data received"}
        )


# ============================================================
# LIVE LOCATION
# ============================================================

class LiveLocationView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):

        hardware = Hardware.objects.filter(
            user=request.user
        ).first()

        if not hardware:
            return Response(
                {"error": "No hardware assigned"},
                status=400
            )

        location = Location.objects.filter(
            hardware=hardware
        ).last()

        if not location:
            return Response(
                {"error": "No location data"},
                status=400
            )

        return Response(
            {
                "latitude": location.latitude,
                "longitude": location.longitude,
                "temperature": location.temperature,
                "status": (
                    "Outside"
                    if hardware.is_outside
                    else "Inside"
                ),
                "current_zone": (
                    hardware.current_zone.name
                    if hardware.current_zone
                    else None
                ),
                "last_updated": location.created_at
            }
        )


# ============================================================
# PARENT ALERTS
# ============================================================

class ParentAlertView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):

        alerts = Alert.objects.filter(
            user=request.user
        ).order_by("-created_at")

        serializer = AlertSerializer(
            alerts,
            many=True
        )

        return Response(
            serializer.data
        )


# ============================================================
# ADMIN - ALL ALERTS
# ============================================================

class AdminAllAlertsView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):

        if not request.user.is_superuser:
            return Response(
                {"error": "Only admin allowed"},
                status=403
            )

        alerts = Alert.objects.all().order_by(
            "-created_at"
        )

        serializer = AlertSerializer(
            alerts,
            many=True
        )

        return Response(
            serializer.data
        )


# ============================================================
# ADMIN - CHILD ALERT HISTORY
# ============================================================

class AdminChildAlertHistoryView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request, id):

        child = User.objects.filter(
            id=id
        ).first()

        if not child:
            return Response(
                {"error": "Child not found"},
                status=404
            )

        alerts = Alert.objects.filter(
            user=child
        ).order_by("-created_at")

        serializer = AlertSerializer(
            alerts,
            many=True
        )

        return Response(
            serializer.data
        )


# ============================================================
# MARK ALERT AS READ
# ============================================================

class MarkAlertAsReadView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def patch(self, request, id):

        try:
            alert = Alert.objects.get(
                id=id,
                user=request.user
            )

        except Alert.DoesNotExist:
            return Response(
                {"error": "Alert not found"},
                status=404
            )

        alert.is_read = True
        alert.save()

        return Response(
            {"message": "Alert marked as read"}
        )


# ============================================================
# ADMIN - CHILD LIVE LOCATION
# ============================================================

class AdminChildLiveLocationView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request, id):

        child = User.objects.filter(
            id=id
        ).first()

        if not child:
            return Response(
                {"error": "Child not found"},
                status=404
            )

        hardware = Hardware.objects.filter(
            user=child
        ).first()

        if not hardware:
            return Response(
                {"error": "No hardware assigned"},
                status=400
            )

        location = Location.objects.filter(
            hardware=hardware
        ).last()

        if not location:
            return Response(
                {"error": "No location data"},
                status=400
            )

        return Response(
            {
                "child_id": child.id,
                "child_name": child.username,
                "latitude": location.latitude,
                "longitude": location.longitude,
                "temperature": location.temperature,
                "status": (
                    "Outside"
                    if hardware.is_outside
                    else "Inside"
                ),
                "current_zone": (
                    hardware.current_zone.name
                    if hardware.current_zone
                    else None
                ),
                "last_updated": location.created_at
            }
        )


# ============================================================
# ADMIN - SYSTEM THRESHOLD
# ============================================================

class AdminGetThresholdView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):

        if not request.user.is_superuser:
            return Response(
                {"error": "Admin only"},
                status=403
            )

        threshold = SystemThreshold.objects.last()

        if not threshold:
            threshold = SystemThreshold.objects.create()

        serializer = SystemThresholdSerializer(
            threshold
        )

        return Response(
            serializer.data
        )


# ============================================================
# ADMIN - UPDATE SYSTEM THRESHOLD
# ============================================================

class AdminUpdateThresholdView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def put(self, request):

        threshold = SystemThreshold.objects.last()

        if not threshold:
            threshold = SystemThreshold.objects.create()

        serializer = SystemThresholdSerializer(
            threshold,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Threshold updated",
                    "data": serializer.data
                }
            )

        return Response(
            serializer.errors,
            status=400
        )


# ============================================================
# CLEAR ALL ALERTS
# ============================================================

class ClearAllAlertsView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def delete(self, request):

        alerts = Alert.objects.filter(
            user=request.user
        )

        count = alerts.count()

        alerts.delete()

        return Response(
            {
                "message": (
                    f"{count} alerts cleared successfully"
                )
            }
        )