from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from accounts.models import Company, Location
from .models import Lead, LeadActivity, Stage
from .views import LeadViewSet, LeadActivityViewSet

User = get_user_model()


class LeadViewSetTestCase(APITestCase):
    def setUp(self):
        # Create test company and location
        self.company = Company.objects.create(name="Test Company")
        self.location = Location.objects.create(name="Test Location", company=self.company)

        # Create users
        self.superuser = User.objects.create_superuser(
            username='superuser', email='super@test.com', password='pass'
        )
        self.c_admin = User.objects.create_user(
            username='c_admin', email='cadmin@test.com', password='pass',
            role='C_ADMIN', company=self.company
        )
        self.manager = User.objects.create_user(
            username='manager', email='manager@test.com', password='pass',
            role='MANAGER', company=self.company, location=self.location
        )
        self.agent1 = User.objects.create_user(
            email='agent1@test.com', password='pass',
            role='AGENT', company=self.company
        )
        self.agent2 = User.objects.create_user(
            email='agent2@test.com', password='pass',
            role='AGENT', company=self.company
        )

        # Create stage
        self.stage = Stage.objects.create(name="Test Stage", company=self.company)

        # Create leads
        self.lead1 = Lead.objects.create(
            first_name="John", last_name="Doe", company=self.company,
            location=self.location, assigned_to=self.agent1, created_by=self.manager
        )
        self.lead2 = Lead.objects.create(
            first_name="Jane", last_name="Smith", company=self.company,
            location=self.location, assigned_to=self.agent2, created_by=self.manager
        )
        self.lead3 = Lead.objects.create(
            first_name="Bob", last_name="Wilson", company=self.company,
            location=self.location, assigned_to=None, created_by=self.manager
        )

    def test_agent_queryset_filtering(self):
        """Test that agents only see leads assigned to them"""
        self.client.force_authenticate(user=self.agent1)
        response = self.client.get('/api/leads/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return lead1
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.lead1.id)

    def test_manager_create_lead_sets_location(self):
        """Test that managers creating leads have location set automatically"""
        self.client.force_authenticate(user=self.manager)
        data = {
            'first_name': 'Test',
            'last_name': 'Lead',
            'email': 'test@lead.com'
        }
        response = self.client.post('/api/leads/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        lead = Lead.objects.get(id=response.data['id'])
        self.assertEqual(lead.location, self.location)
        self.assertEqual(lead.company, self.company)

    def test_manager_queryset_filtering(self):
        """Test that managers only see leads assigned to their location"""
        # Create a lead with null location (unassigned)
        unassigned_lead = Lead.objects.create(
            first_name="Unassigned", last_name="Lead", company=self.company,
            location=None, assigned_to=None, created_by=self.c_admin
        )

        self.client.force_authenticate(user=self.manager)
        response = self.client.get('/api/leads/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return leads assigned to manager's location (lead1, lead2, lead3)
        # Should NOT return unassigned_lead
        lead_ids = [lead['id'] for lead in response.data]
        self.assertIn(self.lead1.id, lead_ids)
        self.assertIn(self.lead2.id, lead_ids)
        self.assertIn(self.lead3.id, lead_ids)
        self.assertNotIn(unassigned_lead.id, lead_ids)


class LeadActivityViewSetTestCase(APITestCase):
    def setUp(self):
        # Similar setup as above
        self.company = Company.objects.create(name="Test Company")
        self.location = Location.objects.create(name="Test Location", company=self.company)

        self.agent1 = User.objects.create_user(
            email='agent1@test.com', password='pass',
            role='AGENT', company=self.company
        )
        self.agent2 = User.objects.create_user(
            email='agent2@test.com', password='pass',
            role='AGENT', company=self.company
        )

        self.lead1 = Lead.objects.create(
            first_name="John", last_name="Doe", company=self.company,
            assigned_to=self.agent1
        )
        self.lead2 = Lead.objects.create(
            first_name="Jane", last_name="Smith", company=self.company,
            assigned_to=self.agent2
        )

        # Create activities
        self.activity1 = LeadActivity.objects.create(
            lead=self.lead1, user=self.agent1, activity_type='note', description='Test note 1'
        )
        self.activity2 = LeadActivity.objects.create(
            lead=self.lead2, user=self.agent2, activity_type='note', description='Test note 2'
        )

    def test_agent_activity_queryset_filtering(self):
        """Test that agents only see activities for leads assigned to them"""
        self.client.force_authenticate(user=self.agent1)
        response = self.client.get('/api/lead-activities/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return activity1
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.activity1.id)
