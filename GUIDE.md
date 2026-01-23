# Getting Started with FIT File Creation

## Quick Reference

### Create a FTP Training Workout
```bash
npm run create-workout
# Output: ftp_training_workout_js.fit
```

### Create a Cycling Activity Recording
```bash
npm run create-activity
# Output: cycling_activity.fit (2.4 KB with 60 data points)
```

### Create Example Workouts
```bash
npm run create-examples
# Output: hiit_intervals.fit, running_5k.fit, long_steady_ride.fit
```

### Create Custom Workouts (Easy Builder API)
```bash
node workoutBuilder.js
# Output: sweet_spot.fit, vo2_max.fit, threshold.fit
```

### Generate Everything
```bash
npm run all
```

---

## JavaScript Files Explained

### 1. **fitFileGenerator.js** - Basic FTP Workout
- 📝 Simple example: 25-minute FTP training
- 🔧 Manual FIT protocol implementation
- 💾 Output: `ftp_training_workout_js.fit`
- **Best for:** Understanding FIT format basics

```bash
node fitFileGenerator.js
```

### 2. **activityFileGenerator.js** - Activity Recording
- 🚴 Simulates 1-hour cycling session with GPS data
- 📊 Includes power, heart rate, cadence metrics
- 💾 Output: `cycling_activity.fit`
- **Best for:** Creating recorded ride data

```bash
node activityFileGenerator.js
```

### 3. **advancedExamples.js** - Multiple Workout Types
- ⚡ HIIT intervals (8x 30s hard / 30s easy)
- 🏃 Running 5K speed work
- 🚴 Long steady ride (2 hours)
- 💾 Output: 3 different workout files
- **Best for:** Exploring different training methodologies

```bash
node advancedExamples.js
```

### 4. **workoutBuilder.js** - Easy Workout API ⭐
- 🎯 High-level API for building workouts
- 💪 Helper methods: `.addWarmup()`, `.addInterval()`, `.addRecovery()`
- 📋 Print workout summaries
- 💾 Output: sweet_spot.fit, vo2_max.fit, threshold.fit
- **Best for:** Creating custom workouts quickly

```bash
node workoutBuilder.js
```

---

## Creating Your Own Workout

### Simple Approach (Using WorkoutBuilder API)

```javascript
import { WorkoutBuilder } from './workoutBuilder.js';

// Create a new workout
const workout = new WorkoutBuilder('My Custom Workout', SPORT.CYCLING);

// Add steps using convenient methods
workout
  .addWarmup(300, 50)           // 5 min at 50% FTP
  .addInterval(600, 100, INTENSITY.HARD)  // 10 min hard
  .addRecovery(300, 60)         // 5 min easy
  .addCooldown(300, 50);        // 5 min cool down

// Save the file
workout.save('my_workout.fit');
```

### Manual Approach (Direct FIT Building)

```javascript
import * as fs from 'fs';

class FitBuilder {
  // ... (implementation from fitFileGenerator.js)
}

// Build file data manually
const builder = new FitBuilder(5);  // 5 = workout file type

builder.addMessage(0, {    // File ID message
  0: 5,                    // File type: workout
  1: 1,                    // Manufacturer: development
  3: 12345,                // Serial number
  4: Math.floor(Date.now() / 1000)  // Timestamp
});

// ... add more messages

const fitData = builder.build();
fs.writeFileSync('custom.fit', fitData);
```

---

## Power Target Reference

### FTP % Formula
```
FIT_Power_Value = (FTP_Percentage + 1000)

Examples:
- 40% FTP = 1040
- 50% FTP = 1050
- 75% FTP = 1075
- 85% FTP = 1085
- 100% FTP = 1100
- 120% FTP = 1120
- 150% FTP = 1150
```

### Intensity Levels
| Level | Value | Use Case |
|-------|-------|----------|
| Warmup | 1 | Light aerobic prep |
| Active | 2 | Sustainable effort |
| Hard | 3 | Threshold/VO2 max |
| Recovery | 4 | Easy spinning/between intervals |

---

## Uploading to Garmin

### Option 1: Direct File Transfer
1. Connect Garmin device via USB
2. Navigate to device storage
3. Copy .fit file to `/Workouts` folder
4. Safely eject and disconnect
5. Sync your device

### Option 2: Garmin Connect Web
1. Go to [connect.garmin.com](https://connect.garmin.com)
2. Sign in to your account
3. Navigate to "Training" → "Workouts"
4. Click "Import"
5. Select your .fit file
6. File syncs to device automatically

### Option 3: Garmin Connect Mobile App
1. Open Garmin Connect app
2. Tap "+" → "Import"
3. Select .fit file from phone storage
4. Workout appears on your device

---

## Troubleshooting

### File won't load on device
- ✅ Check file extension is `.fit`
- ✅ Verify CRC checksum
- ✅ Ensure file in correct folder
- ✅ Try newer Garmin firmware

### Workout shows wrong sport
- Check `SPORT` enum value (2=cycling, 1=running, 5=swimming)
- Verify in second parameter of `WorkoutBuilder()`

### Power targets seem wrong
- Remember FIT formula: `value = FTP% + 1000`
- Check that you added 1000 to percentage

### Activity file won't open
- Ensure all required fields in Session message
- Check timestamp format (Unix seconds)
- Verify coordinates in semicircles format

---

## Performance Tips

### File Size Reduction
- Less frequent data sampling (reduce record count)
- Shorter activity durations
- Fewer workout steps

### Data Accuracy
- More records = finer granularity
- Sample every 1-2 seconds for detailed data
- Sample every 60 seconds for summary data

### Best Practices
- Always include File ID message
- Use realistic FTP percentages
- Add meaningful step names
- Test with Garmin simulator first

---

## What's Next?

1. **Modify workouts** - Edit the example files for your training
2. **Create programs** - Build multi-week training plans
3. **Parse existing files** - Read and analyze Garmin data
4. **Integrate with APIs** - Connect to TrainingPeaks, Zwift, etc.

---

## File Format Details

### FIT File Structure
```
[Header: 14 bytes]
  - Header size (1 byte)
  - Protocol version (1 byte)
  - Profile version (2 bytes)
  - Data size (4 bytes)
  - Data type string (4 bytes)
  [optional CRC: 2 bytes]

[Data Section: variable]
  [Message 1]
  [Message 2]
  ...
  [Message N]

[CRC Checksum: 2 bytes]
```

### Message Types Used
- **0** - File ID (required first message)
- **18** - Session (activity summary)
- **19** - Lap (segment summary)
- **20** - Record (data point)
- **34** - Workout (workout metadata)
- **35** - Workout Step (individual steps)

---

## Resources

- 📚 [Garmin Developer Center](https://developer.garmin.com/fit/overview)
- 🔗 [FIT SDK Documentation](https://developer.garmin.com/fit/download)
- 📊 [Garmin Connect](https://connect.garmin.com)
- 💬 [Garmin Forums](https://forums.garmin.com)

---

**Happy training! 🚴‍♂️🏃‍♂️💪**
