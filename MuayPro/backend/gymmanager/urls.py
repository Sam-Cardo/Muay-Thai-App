"""
URL configuration for gymmanager project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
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
from gym import views

# This is the URL configuration for the gymmanager project. It maps URLs to views in the gym app. 
urlpatterns = [
    path('admin/', admin.site.urls),
    path('fighters/', views.fighters),
    path('schedule/', views.schedule),
    path('bouts/', views.bouts),
    path('', views.home),
    path('api/training-plans/', views.create_training_plan),
    path('api/register/', views.register),
    path('api/sign-in/', views.sign_in),
    path('api/fighters/', views.fighter_list),
    path('api/fighters/<int:pk>/', views.fighter_detail), # django needs a whole number and uses a primary key to identify the fighter needed.
]   
