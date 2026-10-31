from django.urls import path

from core import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("ready/", views.ready, name="ready"),
    path("overview/", views.overview, name="overview"),
]
