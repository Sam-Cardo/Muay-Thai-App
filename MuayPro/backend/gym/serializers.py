
from rest_framework import serializers
from .models import Fighter

# converts fighter model into json so my react navtive app can send and receive fighter infomation.
# and acts like a bridge between my django backend and my react native frontend.
class FighterSerializer(serializers.ModelSerializer):

    class Meta:
        model = Fighter
        fields = [
            'id',
            'name',
            'nickname',
            'date_of_birth',
            'height_feet',
            'height_cm',
            'weight_kg',
            'weight_class',
            'experience_level',
            'stance',
            'wins',
            'losses',
            'draws',
            'status',
            'emergency_contact_name',
            'emergency_contact_phone',
        ]
