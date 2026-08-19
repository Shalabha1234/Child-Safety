"""
URL configuration for child_safety project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from management.views import *

urlpatterns = [
    path('admin/', admin.site.urls),
    path('login/', CustomAuthToken.as_view(),name='login'), # token getting
    path('child/',ChildView.as_view()),# child post,get
    path('child-prof/',ChildDetailsView.as_view()), # child profile getting
    path('admin-childs/',AdminChildsView.as_view()),
    # Change password (logged in)
    path("change-password/request-otp/", ChangePasswordRequestOTPView.as_view()),
    path("change-password/confirm/", ChangePasswordConfirmView.as_view()),

    # Forgot password
    path("forgot-password/request-otp/", ForgotPasswordRequestView.as_view()),
    path("forgot-password/confirm/", ForgotPasswordConfirmView.as_view()),

    # hardware management
    path("admin-hardware/", AdminHardwareView.as_view()),
    path("admin-hardware-delete/<int:id>/", AdminHardwareView.as_view()),
    path("admin-search-student/", AdminSearchStudentView.as_view()),
    path("admin-available-hardware/", AvailableHardwareView.as_view()),
    path("admin-assign-hardware/", AssignHardwareView.as_view()),
    path("admin-unassign-hardware/", UnassignHardwareView.as_view()),
    path('my-hardware/', MyHardwareView.as_view(), name='user-hardware-list'),


    # location
    path('safe-zone/', SetSafeZoneView.as_view(), name='set-safe-zone'),
    path("safezones/<int:id>/", SetSafeZoneView.as_view()),
    path("admin-child-safezones/<int:id>/", AdminChildSafeZonesView.as_view()),
    path('live-data/', LiveDataReceiveView.as_view(), name='live-data-receive'),
    path('live-location/',LiveLocationView.as_view()),
    path('alerts/', ParentAlertView.as_view(), name='parent-alerts'),
    path('admin/alerts/', AdminAllAlertsView.as_view(), name='admin-all-alerts'),
    path('admin-alerts/<int:id>/', AdminChildAlertHistoryView.as_view()),
    path("alerts-read/<int:id>/", MarkAlertAsReadView.as_view()),
    path("admin-live-location/<int:id>/", AdminChildLiveLocationView.as_view()),
    path("threshold/", AdminGetThresholdView.as_view()),
    path("threshold-update/", AdminUpdateThresholdView.as_view()),
    path("alerts-clear-all/", ClearAllAlertsView.as_view()),
]
