from django.contrib.auth import authenticate, get_user_model
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


def tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


def user_data(user):
    return {
        "id": user.id,
        "name": user.first_name or user.username,
        "email": user.email,
        "is_staff": user.is_staff,
    }


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    name = (request.data.get("name") or "").strip()
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    if not email or not password:
        return Response({"detail": "Email and password are required."}, status=400)
    if len(password) < 6:
        return Response({"detail": "Password must be at least 6 characters."}, status=400)
    if User.objects.filter(email__iexact=email).exists() or User.objects.filter(
        username=email
    ).exists():
        return Response({"detail": "An account with this email already exists."}, status=400)

    user = User.objects.create_user(
        username=email, email=email, password=password, first_name=name
    )
    return Response({"user": user_data(user), **tokens_for(user)}, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    # Resolve the account by email, then authenticate with its real username
    # (superusers may have a username that differs from their email).
    lookup = User.objects.filter(email__iexact=email).first() or User.objects.filter(
        username__iexact=email
    ).first()
    username = lookup.username if lookup else email

    user = authenticate(username=username, password=password)
    if not user:
        return Response({"detail": "Invalid email or password."}, status=401)
    return Response({"user": user_data(user), **tokens_for(user)})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(user_data(request.user))
