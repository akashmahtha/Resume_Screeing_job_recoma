from django.urls import path
from .views import (
    SignupView,
    LoginView,
    AllUsersView,
    UserActionView,
    ResumeCreateView,
    ResumeListView,
    ResumeDetailView,
    JobListCreateView,
    JobDetailView,
    job_matches,
    all_job_matches,
    UserJobListView,
    UserJobDetailView
)

urlpatterns = [
    # Auth
    path("signup/", SignupView.as_view(), name="signup"),
    path("login/", LoginView.as_view(), name="login"),

    # Admin
    path("users/", AllUsersView.as_view(), name="all-users"),
    path("user/action/", UserActionView.as_view(), name="user-action"),

    # Resume
    path("resumes/", ResumeListView.as_view(), name="resume-list"),
    path("resumes-create/", ResumeCreateView.as_view(), name="resume-create"),
    path("resumes/<int:id>/", ResumeDetailView.as_view(), name="resume-detail"),

    # Job
    path("jobs/", JobListCreateView.as_view(), name="job-list-create"),
    path("jobs/<int:pk>/", JobDetailView.as_view(), name="job-detail"),


    # User routes
    path("user/jobs/", UserJobListView.as_view(), name="user-job-list"),
    path("user/jobs/<int:id>/", UserJobDetailView.as_view(), name="user-job-detail"),

    # Matching
    path("jobs/<int:job_id>/matches/", job_matches, name="job-matches"),
    path("jobs/matches/all/", all_job_matches, name="all-job-matches"),
]
