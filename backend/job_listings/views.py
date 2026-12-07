
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from .models import JobListing
from .serializers import JobListingSerializer
from .rules_engine import analyze_job


class JobListingViewSet(viewsets.ModelViewSet):

    queryset = JobListing.objects.all().order_by('-created_at')
    serializer_class = JobListingSerializer
    # Anyone can browse and analyze jobs; only signed-in users can create/edit/delete.
    permission_classes = [IsAuthenticatedOrReadOnly]

    @action(detail=True, methods=['get'])
    def analyze(self, request, pk=None):

        job = self.get_object()

        job_data = {
            "title": job.title,
            "company_name": job.company_name,
            "description": job.description,
            "salary": job.salary,
            "recruiter_email": job.recruiter_email,
            "company_website": job.company_website
        }

        result = analyze_job(job_data)

        return Response({
            "job_id": job.id,
            "job_title": job.title,
            "company_name": job.company_name,
            "analysis": result
        })
