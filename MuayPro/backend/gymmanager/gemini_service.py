# imports
from django.conf import settings
from groq import Groq

# Connect to Groq
client = Groq(api_key=settings.GROQ_API_KEY)


# Generate an AI training plan and use a f string to give the ability of using the fighter's information in the prompt. 
def generate_training_plan(fighter):

    prompt = f"""
            You are an experienced Muay Thai coach creating a personalised
            weekly training plan for a fighter.

            Fighter information:
            Name: {fighter['name']}
            Experience: {fighter['experience']}
            Weight: {fighter['weight']} kg
            Training goal: {fighter['goal']}
            Training days per week: {fighter['training_days']}

            Create a realistic weekly training plan based on the fighter's
            experience, weight and training goal.

            Requirements:
            - Include exactly the requested number of training days.
            - Include rest or active recovery on the remaining days.
            - Give each session a specific purpose.
            - Include warm-up, main training and cooldown.
            - Include specific exercises, sets, reps, rounds and rest periods.
            - Use realistic Muay Thai training such as pad work, bag work,
            shadowboxing, clinch work, footwork and strength conditioning.
            - Explain what each exercise is improving.
            - Include session duration and intensity out of 10.
            - Adjust the difficulty to the fighter's experience.
            - Avoid repetitive or generic workouts.
            - Allow enough recovery between intense sessions.
            - Do not invent upcoming fights, injuries or fighter statistics.

            Use this format:

            MONDAY - Session Name
            Focus:
            Duration:
            Intensity:

            Warm-up:
            - Exercise, duration or reps.

            Main Session:
            - Exercise, sets, reps, rounds and rest.

            Cooldown:
            - Exercise and duration.

            Repeat this format for each training day.

            For rest days, simply state REST or ACTIVE RECOVERY.

            Do not use Markdown symbols, tables or HTML.
            Keep the plan clear, practical and easy to follow on a mobile app.
            """

# this sends the prompt to the Groq API and specifies the model, who is requesting the prompt and what the prompt contains that it will use to generate the response. 
    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

# gets the first reponse from the AI and returns the content of the message as a string.
    return response.choices[0].message.content
