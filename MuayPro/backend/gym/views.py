from django.shortcuts import render

# imports
from .models import Fighter
from .serializers import FighterSerializer
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import TrainingPlan, Gym
from gymmanager.gemini_service import generate_training_plan
from django.contrib.auth.models import User
from django.contrib.auth import authenticate

# Fighters view that renders the fighters.html template with all fighters from the database.
def fighters(request):
    fighters = Fighter.objects.all()
    return render(request, 'fighters.html', {'fighters': fighters})

# Home view that renders the home.html template.
def home(request):
    return render(request, 'home.html')

# Schedule view that renders the schedule.html template with all schedule from the database.
def schedule(request):
    return render(request, 'schedule.html', {'schedule': schedule}) 

# Bouts view that renders the bouts.html template with all bouts from the database.
def bouts(request):
    return render(request, 'bouts.html', {'bouts': bouts})

# API view to create a training plan based on fighter data. It generates a training plan using the Grok API and saves it to the database.
@api_view(['POST'])

def create_training_plan(request):
    fighter_data = request.data
    plan = generate_training_plan(fighter_data)
    coach = User.objects.first()
    gym = Gym.objects.first()

    if not coach or not gym:
        return Response({
            "error": "A coach and gym must exist before saving a plan."
        }, status=400)

    training_plan = TrainingPlan.objects.create(
        coach=coach,
        gym=gym,
        title=f"{fighter_data['name']}'s AI Training Plan",
        goal=fighter_data['goal'],
        generated_by_ai=True,
        plan_content=plan,
        status="draft"
    )

    return Response({
        "id": training_plan.id,
        "title": training_plan.title,
        "training_plan": training_plan.plan_content
    }, status=201)


# API view to register a new user. It checks if all required fields are provided and if the email is unique before creating a new user account.
@api_view(['POST'])
def register(request):

    first_name = request.data.get('first_name')
    last_name = request.data.get('last_name')
    email = request.data.get('email')
    password = request.data.get('password')

    if not first_name or not last_name or not email or not password:
        return Response({"error": "All fields are required."}, status=400)

    if User.objects.filter(username=email).exists():
        return Response({"error": "An account with this email already exists."}, status=400)

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name
    )

    return Response({"message": "Account created successfully."}, status=201)

# API view to sign in a user. It authenticates the user based on the provided email and password.
@api_view(['POST'])
def sign_in(request):

    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(username=email, password=password)

    if user is None:
        return Response({"error": "Invalid email or password."}, status=400)

    return Response({"message": "Signed in successfully."}, status=200)



# API view to list all fighters or create a new fighter. It handles GET requests to retrieve all fighters and POST requests to create a new fighter.
@api_view(['GET', 'POST'])
def fighter_list(request):

    if request.method == 'GET':
        fighters = Fighter.objects.all()
        serializer = FighterSerializer(fighters, many=True)
        return Response(serializer.data)

    serializer = FighterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)


# API view to retrieve, update, or delete a specific fighter based on their primary key (pk). It handles GET, PUT, and DELETE requests.
@api_view(['GET'])
def fighter_detail(request, pk):

    try:
        fighter = Fighter.objects.get(pk=pk)
    except Fighter.DoesNotExist:
        return Response({"error": "Fighter not found."}, status=404)

    serializer = FighterSerializer(fighter)
    return Response(serializer.data)