from rest_framework.routers import DefaultRouter
from .views import JobListingViewSet

router = DefaultRouter()

router.register('jobs', JobListingViewSet)

urlpatterns = router.urls