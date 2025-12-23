from fit_tool.fit_file_builder import FitFileBuilder
from fit_tool.profile.messages.file_id_message import FileIdMessage
from fit_tool.profile.profile_type import FileType, Manufacturer, Sport
from fit_tool.profile.messages.record_message import RecordMessage
from datetime import datetime, timezone

def create_fit_file(filename, start_time: datetime):
    builder = FitFileBuilder(auto_define=True)

    # 1. Define File Identity
    file_id = FileIdMessage()
    file_id.type = FileType.ACTIVITY
    file_id.manufacturer = Manufacturer.DEVELOPMENT
    file_id.time_created = int(start_time.timestamp() * 1000)
    builder.add(file_id)

    # 2. Add Activity Data (Example: 1 minute of activity)
    for i in range(60):
        record = RecordMessage()
        record.timestamp = int((start_time.timestamp() + i) * 1000)
        record.distance = i * 5  # meters
        record.speed = 5.0      # m/s
        builder.add(record)

    # 3. Build and Save
    fit_file = builder.build()
    fit_file.to_file(filename)
    print(f"File {filename} created for date: {start_time}")

# Set your desired training date here
training_date = datetime(2025, 12, 25, 10, 0, 0, tzinfo=timezone.utc)
create_fit_file("my_training.fit", training_date)