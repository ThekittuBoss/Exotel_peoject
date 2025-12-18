from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Company, Location, User, ActivityLog


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = '__all__'


class LocationSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.name', read_only=True)
    manager_name = serializers.SerializerMethodField()

    def get_manager_name(self, obj):
        if obj.manager:
            return f"{obj.manager.first_name} {obj.manager.last_name}"
        return None

    class Meta:
        model = Location
        fields = '__all__'


class UserListSerializer(serializers.ModelSerializer):
    company_name = serializers.SerializerMethodField()
    location_name = serializers.SerializerMethodField()
    location_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'phone', 'role', 'company_name', 'location_name', 'location_id', 'is_active']

    def get_company_name(self, obj):
        return obj.company.name if obj.company else None

    def get_location_name(self, obj):
        return obj.location.name if obj.location else None

    def get_location_id(self, obj):
        return obj.location.id if obj.location else None


class UserDetailSerializer(serializers.ModelSerializer):
    company = CompanySerializer(read_only=True)
    location = LocationSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'phone', 'role', 'company', 'location', 'avatar', 'is_active', 'date_joined', 'is_superuser']

    def validate(self, data):
        request = self.context.get('request')
        if not request:
            raise serializers.ValidationError("Request context is required.")

        user = request.user
        instance = self.instance

        # C_ADMIN can only update users within their company
        if user.role == 'C_ADMIN':
            if instance.company != user.company:
                raise serializers.ValidationError("You can only update users within your company.")

            # C_ADMIN can only set role to MANAGER or AGENT
            if 'role' in data and data['role'] not in ['MANAGER', 'AGENT']:
                raise serializers.ValidationError("Company Admin can only set role to Manager or Agent.")

        # MANAGER can only update users within their location
        elif user.role == 'MANAGER':
            if instance.location != user.location:
                raise serializers.ValidationError("You can only update users within your location.")

            # MANAGER can only set role to AGENT
            if 'role' in data and data['role'] != 'AGENT':
                raise serializers.ValidationError("Location Manager can only set role to Agent.")

        return data


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'first_name', 'last_name', 'phone', 'password', 'role', 'company', 'location']

    def validate(self, data):
        request = self.context.get('request')
        if not request:
            raise serializers.ValidationError("Request context is required.")

        creator = request.user
        role_to_create = data.get('role')

        # Define allowed creations
        allowed_creations = {
            'SUPERUSER': ['C_ADMIN'],
            'C_ADMIN': ['MANAGER'],
            'MANAGER': ['AGENT'],
        }

        if creator.is_superuser:
            # Superuser can create C_ADMIN, and set company/location freely
            if role_to_create not in allowed_creations['SUPERUSER']:
                raise serializers.ValidationError("Superuser can only create Company Admins.")
        elif creator.role == 'C_ADMIN':
            if role_to_create not in allowed_creations['C_ADMIN']:
                raise serializers.ValidationError("Company Admin can only create Location Managers.")
            # Set company to creator's company
            data['company'] = creator.company
        elif creator.role == 'MANAGER':
            if role_to_create not in allowed_creations['MANAGER']:
                raise serializers.ValidationError("Location Manager can only create Agents.")
            # Set company and location to creator's
            data['company'] = creator.company
            data['location'] = creator.location
        else:
            raise serializers.ValidationError("You do not have permission to create users.")

        return data

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class ActivityLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = ActivityLog
        fields = '__all__'


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')
        if email and password:
            user = authenticate(username=email, password=password)
            if user:
                if user.is_active:
                    data['user'] = user
                else:
                    raise serializers.ValidationError('User account is disabled.')
            else:
                raise serializers.ValidationError('Unable to log in with provided credentials.')
        else:
            raise serializers.ValidationError('Must include email and password.')
        return data
