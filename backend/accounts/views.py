from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from drf_spectacular.utils import extend_schema, inline_serializer
from .models import Company, Location, User
from .serializers import (
    CompanySerializer, LocationSerializer, UserListSerializer,
    UserDetailSerializer, UserCreateSerializer, LoginSerializer
)
from .permissions import (
    IsSuperUserOrCompanyAdmin, IsWithinSameCompany
)


class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Company.objects.all()
        elif self.request.user.role == 'C_ADMIN':
            return Company.objects.all()
        return Company.objects.none()

    @extend_schema(description="Retrieve a list of companies", responses={200: CompanySerializer(many=True)})
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @extend_schema(description="Create a new company", request=CompanySerializer, responses={201: CompanySerializer})
    def create(self, request, *args, **kwargs):
        if not request.user.is_superuser:
            return Response({"detail": "Only superuser can create companies."}, status=status.HTTP_403_FORBIDDEN)
        return super().create(request, *args, **kwargs)

    @extend_schema(description="Retrieve a specific company", responses={200: CompanySerializer})
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    @extend_schema(description="Update a company", request=CompanySerializer, responses={200: CompanySerializer})
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)

    @extend_schema(description="Partially update a company", request=CompanySerializer, responses={200: CompanySerializer})
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)

    @extend_schema(description="Delete a company", responses={204: None})
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    permission_classes = [IsAuthenticated, IsWithinSameCompany]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Location.objects.all()
        elif self.request.user.role == 'C_ADMIN':
            return Location.objects.filter(company=self.request.user.company)
        elif self.request.user.role == 'MANAGER':
            if self.request.user.location:
                return Location.objects.filter(id=self.request.user.location.id)
            return Location.objects.none()
        return Location.objects.none()

    @extend_schema(description="Retrieve a list of locations", responses={200: LocationSerializer(many=True)})
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @extend_schema(description="Create a new location", request=LocationSerializer, responses={201: LocationSerializer})
    def create(self, request, *args, **kwargs):
        if not (request.user.is_superuser or request.user.role == 'C_ADMIN'):
            return Response({"detail": "Only superuser or company admin can create locations."}, status=status.HTTP_403_FORBIDDEN)
        # For non-superusers, set company to their company
        if not request.user.is_superuser:
            request.data['company'] = request.user.company.id
        return super().create(request, *args, **kwargs)

    @extend_schema(description="Retrieve a specific location", responses={200: LocationSerializer})
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    @extend_schema(description="Update a location", request=LocationSerializer, responses={200: LocationSerializer})
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)

    @extend_schema(description="Partially update a location", request=LocationSerializer, responses={200: LocationSerializer})
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)

    @extend_schema(description="Delete a location", responses={204: None})
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated, IsWithinSameCompany]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return User.objects.all()
        elif self.request.user.role == 'C_ADMIN':
            return User.objects.filter(company=self.request.user.company)
        elif self.request.user.role == 'MANAGER':
            if self.request.user.location:
                return User.objects.filter(location=self.request.user.location)
            # MANAGER without location can only see themselves
            return User.objects.filter(id=self.request.user.id)
        elif self.request.user.role == 'AGENT':
            return User.objects.filter(id=self.request.user.id)
        return User.objects.none()

    def get_serializer_class(self):
        if self.action == 'list':
            return UserListSerializer
        elif self.action == 'retrieve':
            return UserDetailSerializer
        elif self.action == 'create':
            return UserCreateSerializer
        return UserDetailSerializer

    @extend_schema(description="Retrieve a list of users", responses={200: UserListSerializer(many=True)})
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)

    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    @extend_schema(description="Update a user", request=UserDetailSerializer, responses={200: UserDetailSerializer})
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)

    @extend_schema(description="Delete a user", responses={204: None})
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


class DashboardViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        description="Retrieve dashboard statistics",
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'total_companies': {'type': 'integer'},
                    'total_users': {'type': 'integer'},
                    'total_locations': {'type': 'integer'},
                    'active_users': {'type': 'integer'},
                }
            }
        }
    )
    def list(self, request):
        user = request.user
        if user.is_superuser:
            total_companies = Company.objects.count()
            total_users = User.objects.count()
            total_locations = Location.objects.count()
            active_users = User.objects.filter(is_active=True).count()
        elif user.role == 'C_ADMIN':
            total_companies = 1  # Only their company
            total_users = User.objects.filter(company=user.company).count()
            total_locations = Location.objects.filter(company=user.company).count()
            active_users = User.objects.filter(company=user.company, is_active=True).count()
        elif user.role == 'MANAGER':
            total_companies = 1
            if user.location:
                total_users = User.objects.filter(location=user.location).count()
                active_users = User.objects.filter(location=user.location, is_active=True).count()
            else:
                total_users = 0
                active_users = 0
            total_locations = 1  # Only their location
        elif user.role == 'AGENT':
            total_companies = 1
            total_users = 1  # Only themselves
            total_locations = 1
            active_users = 1 if user.is_active else 0
        else:
            total_companies = 0
            total_users = 0
            total_locations = 0
            active_users = 0

        data = {
            'total_companies': total_companies,
            'total_users': total_users,
            'total_locations': total_locations,
            'active_users': active_users,
        }
        return Response(data)


class LoginView(APIView):
    permission_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            user_serializer = UserDetailSerializer(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': user_serializer.data
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserDetailSerializer(request.user)
        return Response(serializer.data)
