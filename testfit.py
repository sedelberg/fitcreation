import datetime
from fit_tool.fit_file_builder import FitFileBuilder
from fit_tool.profile.messages.file_id_message import FileIdMessage
from fit_tool.profile.messages.workout_message import WorkoutMessage
from fit_tool.profile.messages.workout_step_message import WorkoutStepMessage
from fit_tool.profile.profile_type import Sport, Intensity, WorkoutStepDuration, WorkoutStepTarget, Manufacturer, FileType

def create_power_step(name, duration_sec, ftp_percent, intensity):
    step = WorkoutStepMessage()
    step.workout_step_name = name
    step.intensity = intensity
    step.duration_type = WorkoutStepDuration.TIME
    step.duration_time = float(duration_sec)
    
    # In FIT files, power as % of FTP is stored as (Percent + 1000)
    # Example: 50% FTP = 1050
    target_value = ftp_percent + 1000
    
    step.target_type = WorkoutStepTarget.POWER
    step.custom_target_value_low = target_value
    step.custom_target_value_high = target_value
    return step

def main():
    # 1. File Identity
    file_id = FileIdMessage()
    file_id.type = FileType.WORKOUT
    file_id.manufacturer = Manufacturer.DEVELOPMENT.value
    file_id.time_created = round(datetime.datetime.now().timestamp() * 1000)
    file_id.serial_number = 12345

    # 2. Define the Steps
    workout_steps = []

    # Step 1: 5 min at 50% FTP
    workout_steps.append(
        create_power_step("5min 50% FTP", 300, 50, Intensity.WARMUP)
    )

    # Step 2: 5 min at 75% FTP
    workout_steps.append(
        create_power_step("5min 75% FTP", 300, 75, Intensity.ACTIVE)
    )

    # 3. Workout General Info
    workout_message = WorkoutMessage()
    workout_message.workout_name = 'Custom FTP Training'
    workout_message.sport = Sport.CYCLING
    workout_message.num_valid_steps = len(workout_steps)

    # 4. Build the File
    builder = FitFileBuilder(auto_define=True, min_string_size=50)
    builder.add(file_id)
    builder.add(workout_message)
    builder.add_all(workout_steps)

    fit_file = builder.build()
    
    # Save in current directory for Codespaces
    out_path = 'ftp_training_workout.fit'
    fit_file.to_file(out_path)
    print(f"Workout created successfully: {out_path}")

if __name__ == "__main__":
    main()