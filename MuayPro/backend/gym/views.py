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

# This function handles the creation of a training plan for a fighter. It takes the fighter's data from the request, generates a training plan using the Grok API, 
# and saves it to the database. It also checks if a coach and gym exist before saving the plan.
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

# retrieves the first name, last name, email, and password from the request data. It checks if any of these fields are missing and returns an error response if so.
# It also checks if a user with the provided email already exists in the database. If all validations pass, 
# it creates a new user account using Django's built-in User model and returns a success message.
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

# retrieves the email and password from the request data and attempts to authenticate the user using Django's built-in authentication system.
# If authentication fails, it returns an error response; otherwise, it returns a success message.
    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(username=email, password=password)

    if user is None:
        return Response({"error": "Invalid email or password."}, status=400)

    return Response({"message": "Signed in successfully."}, status=200)



# API view to list all fighters or create a new fighter.
# It handles GET requests to retrieve all fighters and POST requests to create a new fighter.
@api_view(['GET', 'POST'])
def fighter_list(request):

    # Handles GET requests to retrieve all fighters.
    if request.method == 'GET':
        fighters = Fighter.objects.all()
        serializer = FighterSerializer(fighters, many=True)
        return Response(serializer.data)

    # Handles POST requests to create a new fighter.
    serializer = FighterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)

# API view to retrieve, update, or delete a specific fighter.
@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def fighter_detail(request, pk):

# tries to get the fighter with the given primary key (pk) from the database. If the fighter does not exist, it returns a 404 error response.
    try:
        fighter = Fighter.objects.get(pk=pk)
    except Fighter.DoesNotExist:
        return Response({"error": "Fighter not found."}, status=404)

# handles GET requests to retrieve the details of a specific fighter. It serializes the fighter object and returns the serialized data as a JSON response.
    if request.method == 'GET':
        serializer = FighterSerializer(fighter)
        return Response(serializer.data)

# handles PUT and PATCH requests to update the details of a specific fighter. It uses the FighterSerializer to validate and save the updated data. 
# If the data is valid, it saves the changes and returns the updated fighter data. If not, it returns validation errors with a 400 status code.
    if request.method == 'PUT' or request.method == 'PATCH':
        serializer = FighterSerializer(
            fighter,
            data=request.data,
            partial=request.method == 'PATCH'
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)

# handles DELETE requests to delete a specific fighter from the database. If the fighter is successfully deleted, it returns a 204 No Content status code.
    if request.method == 'DELETE':
        fighter.delete()
        return Response(status=204)