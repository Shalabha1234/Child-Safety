from django.conf import settings
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404

from rest_framework import authentication, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import *
from .serializers import *
from .utils import generate_otp, calculate_distance


# ============================================================
# EMAIL HELPER
# ============================================================

def send_email_safely(subject, message, recipient):
    """
    Sends an email without allowing email-server problems
    to crash the API request.

    Returns:
        True  -> email was sent successfully
        False -> email could not be sent
    """

    try:
        if not recipient:
            print("EMAIL ERROR: No recipient email provided.")
            return False

        if not settings.EMAIL_HOST_USER:
            print("EMAIL ERROR: EMAIL_HOST_USER is not configured.")
            return False

        if not settings.EMAIL_HOST_PASSWORD:
            print("EMAIL ERROR: EMAIL_HOST_PASSWORD is not configured.")
            return False

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[recipient],
            fail_silently=False,
        )

        print(f"EMAIL SUCCESS: Email sent to {recipient}")
        return True

    except Exception as e:
        print(f"EMAIL ERROR: Could not send email to {recipient}")
        print(f"EMAIL ERROR DETAILS: {str(e)}")
        return False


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

        return Response(data, status=status.HTTP_200_OK)


# ============================================================
# CHILD REGISTRATION
# ============================================================

class ChildView(APIView):

    def post(self, request):

        serializer = UserSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = serializer.save()

        except Exception as e:
            print("REGISTRATION ERROR:", str(e))

            return Response(
                {
                    "success": False,
                    "message": "Unable to create account.",
                    "error": str(e),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ----------------------------------------------------
        # Send registration email
        # ----------------------------------------------------

        email_sent = send_email_safely(
            subject="Registration Successful",
            message=(
                f"Hello {user.first_name},\n\n"
                "Your registration was successful!\n\n"
                "You can now log in to the Child Safety application.\n\n"
                "Thank you,\n"
                "Child Safety Team"
            ),
            recipient=user.email,
        )

        # ----------------------------------------------------
        # IMPORTANT:
        # Account creation succeeds even if email fails.
        # ----------------------------------------------------

        if email_sent:

            return Response(
                {
                    "success": True,
                    "message": "Successfully Registered",
                    "email_sent": True,
                },
                status=status.HTTP_201_CREATED,
            )

        else:

            return Response(
                {
                    "success": True,
                    "message": "Successfully Registered",
                    "email_sent": False,
                    "email_message": (
                        "Account was created successfully, "
                        "but the confirmation email could not be sent."
                    ),
                },
                status=status.HTTP_201_CREATED,
            )

    def get(self, request):

        childs = User.objects.filter(is_superuser=False)

        serializer = UserViewSerializer(
            childs,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# CHILD DETAILS
# ============================================================

class ChildDetailsView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request, *args, **kwargs):

        user = request.user

        serializer = UserViewSerializer(user)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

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
                {"message": "Data updated"},
                status=status.HTTP_200_OK
            )

        return Response(
            user_serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, *args, **kwargs):

        user = request.user

        user.delete()

        return Response(
            {"message": "Account deleted successfully"},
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
                status=status.HTTP_400_BAD_REQUEST
            )

        # Generate OTP
        otp = generate_otp()

        OTP.objects.create(
            user=user,
            otp=otp
        )

        # Send email
        email_sent = send_email_safely(
            subject="OTP for Password Change",
            message=(
                f"Your OTP is {otp}.\n\n"
                "This OTP is valid for 5 minutes.\n\n"
                "Child Safety Team"
            ),
            recipient=user.email,
        )

        if not email_sent:

            # Remove OTP if email could not be sent.
            OTP.objects.filter(
                user=user,
                otp=otp
            ).delete()

            return Response(
                {
                    "success": False,
                    "error": (
                        "Unable to send OTP email. "
                        "Please try again later."
                    ),
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {
                "success": True,
                "message": "OTP sent to email"
            },
            status=status.HTTP_200_OK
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

        otp_obj = (
            OTP.objects
            .filter(
                user=user,
                otp=otp
            )
            .last()
        )

        if not otp_obj or otp_obj.is_expired():

            return Response(
                {"error": "Invalid or expired OTP"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        otp_obj.delete()

        # Confirmation email
        send_email_safely(
            subject="Password Changed Successfully",
            message=(
                "Your password has been updated successfully.\n\n"
                "If you did not make this change, "
                "please contact support immediately."
            ),
            recipient=user.email,
        )

        return Response(
            {
                "success": True,
                "message": "Password changed successfully"
            },
            status=status.HTTP_200_OK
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

        # Generate OTP
        otp = generate_otp()

        OTP.objects.create(
            user=user,
            otp=otp
        )

        # Send OTP email
        email_sent = send_email_safely(
            subject="OTP for Password Reset",
            message=(
                f"Your password reset OTP is {otp}.\n\n"
                "This OTP is valid for 5 minutes.\n\n"
                "If you did not request a password reset, "
                "please ignore this email.\n\n"
                "Child Safety Team"
            ),
            recipient=email,
        )

        if not email_sent:

            # Do not leave an unusable OTP in database.
            OTP.objects.filter(
                user=user,
                otp=otp
            ).delete()

            return Response(
                {
                    "success": False,
                    "error": (
                        "Unable to send OTP email. "
                        "Please try again later."
                    ),
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {
                "success": True,
                "message": "OTP sent to email"
            },
            status=status.HTTP_200_OK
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

        otp_obj = (
            OTP.objects
            .filter(otp=otp)
            .last()
        )

        if not otp_obj or otp_obj.is_expired():

            return Response(
                {"error": "Invalid or expired OTP"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = otp_obj.user

        user.set_password(new_password)
        user.save()

        otp_obj.delete()

        # Confirmation email
        send_email_safely(
            subject="Password Reset Successful",
            message=(
                "Your password has been reset successfully.\n\n"
                "If you did not make this change, "
                "please contact support immediately."
            ),
            recipient=user.email,
        )

        return Response(
            {
                "success": True,
                "message": "Password reset successful"
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN - VIEW CHILDREN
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
            serializer.data,
            status=status.HTTP_200_OK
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
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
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
            serializer.data,
            status=status.HTTP_200_OK
        )

    def delete(self, request, id):

        hardware = get_object_or_404(
            Hardware,
            id=id
        )

        hardware.delete()

        return Response(
            {"message": "Hardware deleted"},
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
                status=status.HTTP_400_BAD_REQUEST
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
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = UserViewSerializer(user)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# AVAILABLE HARDWARE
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
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# ASSIGN HARDWARE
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
                status=status.HTTP_400_BAD_REQUEST
            )

        hardware.user = user
        hardware.is_assigned = True
        hardware.save()

        return Response(
            {"message": "Hardware assigned successfully"},
            status=status.HTTP_200_OK
        )


# ============================================================
# UNASSIGN HARDWARE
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
                status=status.HTTP_400_BAD_REQUEST
            )

        hardware.user = None
        hardware.is_assigned = False
        hardware.save()

        return Response(
            {"message": "Hardware unassigned successfully"},
            status=status.HTTP_200_OK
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
# SAFE ZONE
# ============================================================

class SetSafeZoneView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def post(self, request):

        try:
            name = request.data.get("name")
            latitude = float(request.data.get("latitude"))
            longitude = float(request.data.get("longitude"))
            radius = float(request.data.get("radius"))

        except (TypeError, ValueError):

            return Response(
                {"error": "Invalid safe zone data"},
                status=status.HTTP_400_BAD_REQUEST
            )

        SafeZone.objects.create(
            user=request.user,
            name=name,
            latitude=latitude,
            longitude=longitude,
            radius=radius
        )

        return Response(
            {"message": "Safe zone added successfully"},
            status=status.HTTP_201_CREATED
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
            serializer.data,
            status=status.HTTP_200_OK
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
                status=status.HTTP_404_NOT_FOUND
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
            {"message": "Safe zone updated successfully"},
            status=status.HTTP_200_OK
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
                status=status.HTTP_404_NOT_FOUND
            )

        zone.delete()

        return Response(
            {"message": "Safe zone deleted successfully"},
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN - CHILD SAFE ZONES
# ============================================================

class AdminChildSafeZonesView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request, id):

        try:

            child = User.objects.get(id=id)

        except User.DoesNotExist:

            return Response(
                {"error": "Child not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        safezones = SafeZone.objects.filter(
            user=child
        )

        serializer = SafeZoneSerializer(
            safezones,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# LIVE DATA FROM HARDWARE
# ============================================================

class LiveDataReceiveView(APIView):

    def post(self, request):

        try:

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

        except (TypeError, ValueError):

            return Response(
                {"error": "Invalid live data"},
                status=status.HTTP_400_BAD_REQUEST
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
                status=status.HTTP_400_BAD_REQUEST
            )

        Location.objects.create(
            hardware=hardware,
            latitude=latitude,
            longitude=longitude,
            temperature=temperature,
            emergency=emergency_status
        )

        # ----------------------------------------------------
        # TEMPERATURE ALERT
        # ----------------------------------------------------

        threshold = SystemThreshold.objects.last()

        if threshold:

            if (
                temperature > threshold.max_temperature
                or
                temperature < threshold.min_temperature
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

        # ----------------------------------------------------
        # EMERGENCY BUTTON
        # ----------------------------------------------------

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

        # ----------------------------------------------------
        # SAFE ZONE CHECK
        # ----------------------------------------------------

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

        # ----------------------------------------------------
        # INSIDE SAFE ZONE
        # ----------------------------------------------------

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

        # ----------------------------------------------------
        # OUTSIDE SAFE ZONE
        # ----------------------------------------------------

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
            {"message": "Live data received"},
            status=status.HTTP_200_OK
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
                status=status.HTTP_400_BAD_REQUEST
            )

        location = (
            Location.objects
            .filter(hardware=hardware)
            .last()
        )

        if not location:

            return Response(
                {"error": "No location data"},
                status=status.HTTP_400_BAD_REQUEST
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
                "last_updated": location.created_at,
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# PARENT ALERTS
# ============================================================

class ParentAlertView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):

        alerts = (
            Alert.objects
            .filter(user=request.user)
            .order_by("-created_at")
        )

        serializer = AlertSerializer(
            alerts,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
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
                status=status.HTTP_403_FORBIDDEN
            )

        alerts = (
            Alert.objects
            .all()
            .order_by("-created_at")
        )

        serializer = AlertSerializer(
            alerts,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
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
                status=status.HTTP_404_NOT_FOUND
            )

        alerts = (
            Alert.objects
            .filter(user=child)
            .order_by("-created_at")
        )

        serializer = AlertSerializer(
            alerts,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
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
                status=status.HTTP_404_NOT_FOUND
            )

        alert.is_read = True
        alert.save()

        return Response(
            {"message": "Alert marked as read"},
            status=status.HTTP_200_OK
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
                status=status.HTTP_404_NOT_FOUND
            )

        hardware = Hardware.objects.filter(
            user=child
        ).first()

        if not hardware:

            return Response(
                {"error": "No hardware assigned"},
                status=status.HTTP_400_BAD_REQUEST
            )

        location = (
            Location.objects
            .filter(hardware=hardware)
            .last()
        )

        if not location:

            return Response(
                {"error": "No location data"},
                status=status.HTTP_400_BAD_REQUEST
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
                "last_updated": location.created_at,
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN - GET THRESHOLD
# ============================================================

class AdminGetThresholdView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def get(self, request):

        if not request.user.is_superuser:

            return Response(
                {"error": "Admin only"},
                status=status.HTTP_403_FORBIDDEN
            )

        threshold = SystemThreshold.objects.last()

        if not threshold:

            threshold = SystemThreshold.objects.create()

        serializer = SystemThresholdSerializer(
            threshold
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN - UPDATE THRESHOLD
# ============================================================

class AdminUpdateThresholdView(APIView):

    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    def put(self, request):

        if not request.user.is_superuser:

            return Response(
                {"error": "Admin only"},
                status=status.HTTP_403_FORBIDDEN
            )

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
                    "data": serializer.data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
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
            },
            status=status.HTTP_200_OK
        )