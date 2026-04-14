from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.conf import settings  # refers to your custom user
from django.utils import timezone

import os
# ------------------------
# Custom User Manager
# ------------------------
class CustomUserManager(BaseUserManager):
    def create_user(self, email, name, phone_no, password=None, user_type='Student'):
        if not email:
            raise ValueError("Users must have an email address")
        email = self.normalize_email(email)
        user = self.model(
            email=email,
            name=name,
            phone_no=phone_no,
            user_type=user_type
        )
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, phone_no, password):
        user = self.create_user(email, name, phone_no, password, user_type='Admin')
        user.is_staff = True
        user.is_superuser = True
        user.is_approved = True  # Auto-approve superuser
        user.save(using=self._db)
        return user

# ------------------------
# Custom User
# ------------------------
class CustomUser(AbstractBaseUser, PermissionsMixin):
    USER_TYPE_CHOICES = (
        ('Student', 'Student'),
        ('Admin', 'Admin'),
    )

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=100)
    phone_no = models.CharField(max_length=20, unique=True)
    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES, default='Student')
    is_approved = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name', 'phone_no']

    def __str__(self):
        return self.email

# ------------------------
# Resume Model
# ------------------------
class Resume(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="resumes")
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    career_objective = models.TextField(blank=True, null=True)  # 🔹 New field

    def __str__(self):
        return f"{self.full_name}'s Resume"


class Certificate(models.Model):
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name="certificates")
    name = models.CharField(max_length=255)
    link = models.URLField(blank=True, null=True)

    def __str__(self):
        return self.name


class Education(models.Model):
    LEVEL_CHOICES = [
        ("10th", "10th"),
        ("12th", "12th"),
        ("Graduation", "Graduation"),
        ("Post-Graduation", "Post-Graduation"),
        ("Other", "Other"),
    ]
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name="education")
    level = models.CharField(max_length=50, choices=LEVEL_CHOICES)
    school_or_college = models.CharField(max_length=255)
    degree = models.CharField(max_length=255, blank=True, null=True)  # For Graduation/Post-Graduation
    percentage_or_cgpa = models.CharField(max_length=20)
    passing_year = models.CharField(max_length=4, blank=True, null=True)  # 🔹 Added field  

    def __str__(self):
        return f"{self.level} - {self.school_or_college}"


class Skill(models.Model):
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name="skills")
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name

class Project(models.Model):
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name="projects")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    technology = models.CharField(max_length=255, blank=True, null=True)  # 🔹 Added field
    link = models.URLField(blank=True, null=True)  # optional GitHub/Live link

    def __str__(self):
        return self.title

class Job(models.Model):
    JOB_TYPES = [
        ("fulltime", "Full Time"),
        ("internship", "Internship"),
        ("remote", "Remote"),
        ("contract", "Contract"),
    ]

    title = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255, default="Unknown Company")
    job_type = models.CharField(
        max_length=50,
        choices=JOB_TYPES,
        default="fulltime"
    )
    required_skills = models.JSONField(default=list)
    location = models.CharField(max_length=255, blank=True, null=True)
    apply_link = models.URLField(max_length=500, blank=True, null=True)

    created_at = models.DateTimeField(default=timezone.now)   # ✅ safer for migrations
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} at {self.company_name}"
