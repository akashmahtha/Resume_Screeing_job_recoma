from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import CustomUser,Resume,Job,Certificate, Education, Skill,Project


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    user_type = serializers.ChoiceField(choices=[('Student', 'Student'), ('Admin', 'Admin')])

    class Meta:
        model = CustomUser
        fields = ['name', 'email', 'phone_no', 'password', 'user_type','is_approved']

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already exists.")
        return value

    def validate_phone_no(self, value):
        if CustomUser.objects.filter(phone_no=value).exists():
            raise serializers.ValidationError("Phone number already exists.")
        return value

    def create(self, validated_data):
        return CustomUser.objects.create_user(**validated_data)



class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    user_type = serializers.CharField(read_only=True)  # returned in response, not required for input

    def validate(self, data):
        email = data.get("email")
        password = data.get("password")

        user = authenticate(username=email, password=password)
        if user is None:
            raise serializers.ValidationError("Invalid email or password")

        # Attach user to validated data
        data["user"] = user
        data["user_type"] = user.user_type  # include user_type in serializer data
        return data

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'name', 'email', 'phone_no', 'user_type', 'is_approved']

class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = ['id', 'name', 'link']


# ------------------------
# Education Serializer
# ------------------------
class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = ['id', 'level', 'school_or_college', 'degree', 'percentage_or_cgpa','passing_year']


# ------------------------
# Skill Serializer
# ------------------------
class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name']


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "title", "description", "technology", "link"] 

# ------------------------
# Resume Serializer (with nested data)
# ------------------------
class ResumeSerializer(serializers.ModelSerializer):
    certificates = CertificateSerializer(many=True)
    education = EducationSerializer(many=True)
    skills = SkillSerializer(many=True)
    projects = ProjectSerializer(many=True)
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Resume
        fields = [
            "id",
            "user",
            "full_name",
            "email",
            "phone_number",
            "career_objective",
            "certificates",
            "education",
            "skills",
            "projects",
        ]

    def create(self, validated_data):
        certificates_data = validated_data.pop("certificates", [])
        education_data = validated_data.pop("education", [])
        skills_data = validated_data.pop("skills", [])
        projects_data = validated_data.pop("projects", [])

        # ✅ Create Resume instance with logged-in user
        resume = Resume.objects.create(
            user=self.context["request"].user, 
            **validated_data
        )

        # Create nested objects
        for cert in certificates_data:
            Certificate.objects.create(resume=resume, **cert)

        for edu in education_data:
            Education.objects.create(resume=resume, **edu)

        for skill in skills_data:
            Skill.objects.create(resume=resume, **skill)

        for proj in projects_data:
            Project.objects.create(resume=resume, **proj)

        return resume

    # ------------------------
    # UPDATE
    # ------------------------
    def update(self, instance, validated_data):
        certificates_data = validated_data.pop("certificates", [])
        education_data = validated_data.pop("education", [])
        skills_data = validated_data.pop("skills", [])
        projects_data = validated_data.pop("projects", [])

        # ✅ Update basic fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # ✅ Refresh nested relationships
        instance.certificates.all().delete()
        for cert in certificates_data:
            Certificate.objects.create(resume=instance, **cert)

        instance.education.all().delete()
        for edu in education_data:
            Education.objects.create(resume=instance, **edu)

        instance.skills.all().delete()
        for skill in skills_data:
            Skill.objects.create(resume=instance, **skill)

        instance.projects.all().delete()
        for proj in projects_data:
            Project.objects.create(resume=instance, **proj)

        return instance

class JobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = "__all__" 
