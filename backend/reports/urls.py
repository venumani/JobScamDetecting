from django.urls import path
from .views import ScamReportListCreateView

urlpatterns = [
    path('', ScamReportListCreateView.as_view(), name='reports'),
]