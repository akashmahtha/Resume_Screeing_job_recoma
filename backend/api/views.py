from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated, AllowAny,IsAdminUser
from rest_framework.decorators import api_view
from .serializers import (
    SignupSerializer,
    LoginSerializer,
    UserSerializer,
    ResumeSerializer,
    JobSerializer,
)
from .models import CustomUser, Resume, Job
from PyPDF2 import PdfReader
from .utils import parse_resume_text
from .ai_utils import get_model
from functools import lru_cache
from sentence_transformers import SentenceTransformer, util


# Load AI model (Sentence Transformer)
# ------------------------ AI Model ------------------------
@lru_cache(maxsize=1)
def get_ai_model():
    return SentenceTransformer("all-MiniLM-L6-v2")


class SignupView(APIView):
    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "User registered successfully",
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "phone_no": user.phone_no,
                    "user_type": user.user_type,
                }
            }, status=status.HTTP_201_CREATED)
        else:
            print("Signup serializer errors:", serializer.errors)  # Log serializer errors
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data["user"]

            # ✅ Check if user is approved
            if not user.is_approved:
                return Response(
                    {"detail": "Your account has not been approved by the admin yet."},
                    status=status.HTTP_403_FORBIDDEN
                )

            # ✅ Check user_type
            required_user_type = request.data.get("user_type")
            if required_user_type and user.user_type != required_user_type:
                return Response(
                    {"detail": f"Invalid user type. Expected {required_user_type}, but found {user.user_type}."},
                    status=status.HTTP_403_FORBIDDEN
                )

            # ✅ Issue tokens
            refresh = RefreshToken.for_user(user)

            return Response({
                "refresh": str(refresh),
                "access": str(refresh.access_token),
                "user": {
                    "id": user.id,
                    "name": getattr(user, "name", user.email),  # fallback to email if no name
                    "email": user.email,
                    "phone_no": getattr(user, "phone_no", None),
                    "user_type": user.user_type,
                    "is_approved": user.is_approved,
                }
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)




        
class AllUsersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Only fetch pending users (not approved yet)
        users = CustomUser.objects.filter(is_approved=False)
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class UserActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user_id = request.data.get("id")
        action = request.data.get("action")

        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        if action == "approve":
            user.is_approved = True
            user.save()
            return Response({"success": "User approved"}, status=status.HTTP_200_OK)
        elif action == "reject":
            user.delete()
            return Response({"success": "User rejected"}, status=status.HTTP_200_OK)
        else:
            return Response({"error": "Invalid action"}, status=status.HTTP_400_BAD_REQUEST)
        

class ResumeCreateView(generics.CreateAPIView):
    queryset = Resume.objects.all()
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            # ✅ Do NOT pass user here, serializer handles it
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ✅ List All Resumes (Admin / User)
class ResumeListView(generics.ListAPIView):
    queryset = Resume.objects.all()
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # If normal user → only their resumes
        if not self.request.user.is_staff:
            return Resume.objects.filter(user=self.request.user)
        return Resume.objects.all()


# ✅ Get Single Resume Detail
class ResumeDetailView(generics.RetrieveAPIView):
    queryset = Resume.objects.all()
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "id"



# ------------------------ # Job CRUD (Admin only) # ------------------------ 
class JobListCreateView(generics.ListCreateAPIView): 
    queryset = Job.objects.all() 
    serializer_class = JobSerializer 
    permission_classes = [IsAdminUser]

    def perform_create(self, serializer):
        job = serializer.save()
        print("Job created:", job)
        print("Required skills:", job.required_skills)

# Retrieve + Update + Delete jobs (admin only)
class JobDetailView(generics.RetrieveUpdateDestroyAPIView): 
    queryset = Job.objects.all() 
    serializer_class = JobSerializer 
    permission_classes = [IsAdminUser]

    def perform_update(self, serializer):
        job = serializer.save()
        print("Job updated:", job)
        print("Required skills:", job.required_skills)



# ---------------- User: Read-Only ----------------
class UserJobListView(generics.ListAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]   # normal users can see jobs


class UserJobDetailView(generics.RetrieveAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "id"

# ------------------------ # Matching Function # ------------------------

def match_resume_to_job(resume: Resume, job: Job):
    model = get_ai_model()  # aapka embedding model

    resume_text = f"""
    {resume.full_name or ""}
    Skills: {", ".join([s.name for s in resume.skills.all()])}
    """

    job_text = f"""
    {job.title} at {job.company_name}
    Required Skills: {", ".join(job.required_skills or [])}
    """

    # Compute similarity score
    resume_embedding = model.encode(resume_text, convert_to_tensor=True)
    job_embedding = model.encode(job_text, convert_to_tensor=True)

    score = util.pytorch_cos_sim(resume_embedding, job_embedding).item() * 100

    return {
        "resume": resume.full_name,
        "company_name": job.company_name,
        "job_title": job.title,
        "required_skills": job.required_skills or [],  # ✅ always send a list
        "match_score": round(score, 2),
    }


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def job_matches(request, job_id):
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    resumes = Resume.objects.filter(user=request.user)
    results = [match_resume_to_job(resume, job) for resume in resumes]
    results = sorted(results, key=lambda x: x["match_score"], reverse=True)
    return Response(results, status=200)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def all_job_matches(request):
    user_resumes = Resume.objects.filter(user=request.user)
    jobs = Job.objects.all()
    results = []

    for job in jobs:
        best_match = None
        for resume in user_resumes:
            match = match_resume_to_job(resume, job)
            # Keep only the highest score per job
            if not best_match or match["match_score"] > best_match["match_score"]:
                best_match = match
        if best_match:
            results.append(best_match)

    # Sort jobs by match_score descending
    results = sorted(results, key=lambda x: x["match_score"], reverse=True)
    return Response(results, status=200)



