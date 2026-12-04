<?php

namespace App\Enums;

enum ActivityType: string
{
    case Workout = 'workout';
    case Cardio = 'cardio';
    case Diet = 'diet';
    case Rest = 'rest';
}
