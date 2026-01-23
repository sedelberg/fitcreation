# FIT File Creation with JavaScript

Create Garmin-compatible `.fit` files for training workouts and activities using pure JavaScript. No external SDK required—just Node.js!

## What is a FIT File?

**FIT** (Flexible and Interoperable Data Transfer) is Garmin's binary file format for fitness data. It's used to:
- Define structured workouts (power targets, intervals, intensities)
- Record activities (GPS, power, heart rate, cadence, etc.)
- Transfer training data to Garmin devices (Edge, Fenix, Epiq, etc.)

## Quick Start

### Prerequisites
- Node.js 14+
- npm

### Installation

```bash
npm install
```

### Generate a FTP Training Workout

```bash
npm run create-workout
```

This creates `ftp_training_workout_js.fit` with:
- Warmup: 5 min at 50% FTP
- Main Set: 5 min at 75% FTP
- Hard Interval: 10 min at 100% FTP
- Cool Down: 5 min at 50% FTP

### Generate a Cycling Activity

```bash
npm run create-activity
```

This creates `cycling_activity.fit` with:
- 1-hour cycling activity
- GPS data (simulated route)
- Power metrics (280W avg, 450W max)
- Heart rate (155 bpm avg, 175 bpm max)
- Cadence and other metrics

## Project Structure

```
fitcreation/
├── package.json                    # Dependencies and scripts
├── fitFileGenerator.js            # Workout file creator
├── activityFileGenerator.js       # Activity file creator
├── ftp_training_workout_js.fit   # Generated workout file
├── cycling_activity.fit          # Generated activity file
└── README.md                      # This file
```

## File Details

### fitFileGenerator.js

Creates structured workout files compatible with Garmin Edge and other devices.

**Key Features:**
- FTP-based power targets
- Multiple intensity levels (warmup, active, hard, recovery)
- Time-based duration targets
- Custom step names

**Example Usage:**
```javascript
const builder = new FitBuilder(FILE_TYPE_WORKOUT);

// Add workout steps
builder.addMessage(35, 35, {
  0: 'Step Name',
  1: INTENSITY_ACTIVE,
  2: 0,                    // duration type (time)
  3: 300,                  // 5 minutes
  4: 5,                    // target type (power)
  5: 1075,                 // 75% FTP (stored as FTP% + 1000)
  6: 1075
});
```

### activityFileGenerator.js

Creates recorded activity files with detailed metrics.

**Data Included:**
- Timestamp for each record
- GPS coordinates (latitude/longitude)
- Distance traveled
- Cadence (pedal revolutions)
- Power output (watts)
- Heart rate (bpm)

## How to Use Generated Files

### Transfer to Garmin Device

1. **Connect your device** to your computer via USB
2. **Copy the .fit file** to your device's `/Workouts` folder (for workouts) or `/Activities` folder (for activities)
3. **Disconnect and sync** your device
4. **Open in Garmin Connect** to view on the web or mobile app

### Upload to Garmin Connect

1. Go to [https://connect.garmin.com](https://connect.garmin.com)
2. Select "Training" → "Workouts"
3. Click "Import" and select your .fit file
4. The workout will sync to your Garmin device

## Customization

### Modify the Workout

Edit [fitFileGenerator.js](fitFileGenerator.js) to change:
- Workout name
- Number of steps
- Duration (in seconds)
- Power targets (formula: `FTPPercent + 1000`)
- Intensity levels

**Intensity Values:**
- `1` = Warmup
- `2` = Active
- `3` = Hard
- `4` = Recovery

**Power Target Formula:**
```
FIT_value = (FTP_percent + 1000)
Examples:
- 50% FTP = 1050
- 75% FTP = 1075
- 100% FTP = 1100
```

### Modify the Activity

Edit [activityFileGenerator.js](activityFileGenerator.js) to:
- Change start time
- Add more data records (increase loop count)
- Modify GPS coordinates
- Adjust power/heart rate ranges
- Add different sports (running, swimming, etc.)

## FIT File Format

The FIT file structure:
```
[Header (14 bytes)]
[File ID Message]
[Workout/Session Message]
[Workout Steps or Records]
[CRC Checksum (2 bytes)]
```

**Key Message Types:**
- `0` - File ID (metadata)
- `18` - Session (activity summary)
- `19` - Lap (segment summary)
- `20` - Record (data point)
- `34` - Workout (workout metadata)
- `35` - Workout Step (individual steps)

## Troubleshooting

### "File not recognized by Garmin device"
- Ensure the file has `.fit` extension
- Check that the CRC checksum is calculated correctly
- Verify the file is in the correct device folder

### "Workout won't appear on device"
- Make sure you're using a recent Garmin firmware
- Try syncing the device after adding the file
- Check Garmin Connect for compatibility

### "Wrong sport or activity type"
- Verify the sport enum value (2 = cycling)
- Check that all required fields are present
- Review the FIT profile documentation

## Advanced Usage

### Adding New Message Types

```javascript
// Add a custom message
builder.addMessage(messageType, messageNumber, {
  fieldId: value,
  fieldId2: value2,
  // ... more fields
});
```

### Extending for Multiple Sports

Replace `SPORT_CYCLING = 2` with:
- `1` = Running
- `3` = Swimming
- `4` = Transition
- `5` = Fitness Equipment

### Recording at Higher Frequency

For more detailed data, reduce the timestamp increment in the loop:
```javascript
timestamp += 5;  // Record every 5 seconds instead of 60
```

## Resources

- [Garmin FIT SDK Documentation](https://developer.garmin.com/fit/overview)
- [Garmin Connect](https://connect.garmin.com)
- [FIT File Format Specification](https://www.thisisant.com/)

## License

MIT