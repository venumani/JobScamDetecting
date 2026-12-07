
from django.db import models
from django.contrib.auth.models import User
from job_listings.models import JobListing


class ScamReport(models.Model):

    REPORT_CHOICES = [
        ('fake_job', 'Fake Job'),
        ('payment_request', 'Payment Request'),
        ('fake_company', 'Fake Company'),
        ('fake_recruiter', 'Fake Recruiter'),
        ('other', 'Other'),
    ]

    job = models.ForeignKey(
        JobListing,
        on_delete=models.CASCADE,
        related_name='reports'
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='scam_reports'
    )

    report_type = models.CharField(
        max_length=30,
        choices=REPORT_CHOICES
    )

    description = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.report_type} - Job ID {self.job.id}"
