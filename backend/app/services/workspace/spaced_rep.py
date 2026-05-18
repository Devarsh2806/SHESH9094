def compute_sm2_schedule(performance_score: int, repetition: int, easiness_factor: float, interval: int):
    """Calculates next review interval based on SM-2 Spaced Repetition logic."""
    new_ef = easiness_factor + (0.1 - (5 - performance_score) * (0.08 + (5 - performance_score) * 0.02))
    if new_ef < 1.3:
        new_ef = 1.3
        
    if performance_score >= 3:
        if repetition == 0:
            new_interval = 1
        elif repetition == 1:
            new_interval = 6
        else:
            new_interval = round(interval * new_ef)
        new_repetition = repetition + 1
    else:
        new_interval = 1
        new_repetition = 0
        
    return {
        "repetition": new_repetition,
        "easiness_factor": new_ef,
        "interval": new_interval
    }
