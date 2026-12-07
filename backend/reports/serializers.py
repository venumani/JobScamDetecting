
from rest_framework import serializers
from .models import ScamReport


class ScamReportSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = ScamReport
        fields = [
            'id',
            'job',
            'user',
            'username',
            'report_type',
            'description',
            'created_at'
        ]

        read_only_fields = ['id', 'user', 'created_at']
