from django.db import models


class JobListing(models.Model):

    title = models.CharField(max_length=200)

    company_name = models.CharField(max_length=200)

    description = models.TextField()

    salary = models.CharField(max_length=100, blank=True)

    recruiter_email = models.EmailField(blank=True)

    company_website = models.URLField(blank=True)

    location = models.CharField(max_length=150, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.company_name}"
