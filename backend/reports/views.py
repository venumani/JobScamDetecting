
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import ScamReport
from .serializers import ScamReportSerializer


class ScamReportListCreateView(generics.ListCreateAPIView):

    serializer_class = ScamReportSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ScamReport.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

