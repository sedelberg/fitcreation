# FIT File Creation Project - Index

## 📋 Project Overview
This is a complete JavaScript/Node.js solution for creating Garmin-compatible `.fit` files for training workouts and activities. No external SDK required—just pure JavaScript!

## 🚀 Quick Links

| File | Purpose | Run With |
|------|---------|----------|
| [fitFileGenerator.js](fitFileGenerator.js) | Basic FTP workout creator | `npm run create-workout` |
| [activityFileGenerator.js](activityFileGenerator.js) | Record cycling activities | `npm run create-activity` |
| [advancedExamples.js](advancedExamples.js) | HIIT, running, steady workouts | `npm run create-examples` |
| [workoutBuilder.js](workoutBuilder.js) | **Easy API** for custom workouts | `node workoutBuilder.js` |

## 📖 Documentation

| File | Contents |
|------|----------|
| [README.md](README.md) | Complete technical reference |
| [GUIDE.md](GUIDE.md) | Step-by-step getting started guide |

## 📁 Generated Files

### Workout Files (Structured Training)
- `ftp_training_workout_js.fit` - 25-min FTP session (5/5/10/5 min)
- `hiit_intervals.fit` - 8 repeats of 30s hard / 30s easy
- `running_5k.fit` - 5K speed work session
- `long_steady_ride.fit` - 2-hour steady pace ride
- `sweet_spot.fit` - 80-min sweet spot intervals
- `vo2_max.fit` - 6 × 3-min VO2 max repeats
- `threshold.fit` - 20-min threshold effort

### Activity Files (Recorded Data)
- `cycling_activity.fit` - 1-hour cycling activity with GPS, power, HR

## ✨ Key Features

✅ **Pure JavaScript** - No external dependencies
✅ **FIT Protocol** - Binary format compatible with all Garmin devices
✅ **Multiple Sports** - Cycling, Running, Swimming support
✅ **Easy API** - High-level builder pattern for quick development
✅ **Real Data** - Activity files with GPS, power, heart rate, cadence
✅ **Well Documented** - Complete guides and examples included
✅ **Ready to Use** - 9 working example files generated

## 🎯 Getting Started

### 1. Generate a Workout
```bash
npm run create-workout
```

### 2. Generate an Activity
```bash
npm run create-activity
```

### 3. Create Custom Workout (Easiest!)
```bash
node workoutBuilder.js
```

### 4. Generate All Examples
```bash
npm run all
```

## 💻 Creating Your Own Workout

```javascript
import { WorkoutBuilder, SPORT, INTENSITY } from './workoutBuilder.js';

const workout = new WorkoutBuilder('My Training', SPORT.CYCLING);

workout
  .addWarmup(300, 50)                              // 5 min @ 50% FTP
  .addInterval(600, 100, INTENSITY.HARD)           // 10 min @ 100% FTP
  .addRecovery(300, 60)                            // 5 min @ 60% FTP
  .addCooldown(300, 50);                           // 5 min @ 50% FTP

workout.save('my_workout.fit');
```

## 📚 Learning Path

1. **Beginner** → Read [README.md](README.md) and [GUIDE.md](GUIDE.md)
2. **Intermediate** → Run `npm run all` and explore generated files
3. **Advanced** → Modify [workoutBuilder.js](workoutBuilder.js) for custom workouts
4. **Expert** → Study [fitFileGenerator.js](fitFileGenerator.js) for FIT protocol details

## 🔧 Available npm Scripts

```bash
npm run create-workout        # Generate basic FTP workout
npm run create-activity       # Generate cycling activity
npm run create-examples       # Generate HIIT, running, steady workouts
npm run all                   # Generate everything above
```

## 📱 Upload to Garmin

### Method 1: Direct USB Transfer
1. Connect Garmin device via USB
2. Copy `.fit` file to `/Workouts` folder
3. Safely eject and sync

### Method 2: Garmin Connect Web
1. Visit [connect.garmin.com](https://connect.garmin.com)
2. Go to Training → Workouts → Import
3. Select your `.fit` file

## 📊 File Statistics

| Metric | Value |
|--------|-------|
| JavaScript Files | 4 |
| Total Code Lines | 1,039 |
| Generated FIT Files | 9 |
| Documentation Files | 3 |
| Dependencies | 0 (pure Node.js) |

## 🎓 Understanding FIT Files

### File Structure
```
[14-byte Header]
[File ID Message] (required)
[Workout/Activity Messages]
[Data Records] (if activity)
[2-byte CRC Checksum]
```

### Power Formula
```
FIT_value = (FTP_percentage + 1000)
50% FTP = 1050
100% FTP = 1100
150% FTP = 1150
```

### Message Types
- `0` - File ID (metadata)
- `18` - Session (activity summary)
- `19` - Lap (segment)
- `20` - Record (data point)
- `34` - Workout (workout metadata)
- `35` - Workout Step (individual step)

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| File not recognized | Ensure `.fit` extension and valid CRC |
| Wrong sport | Check sport enum (1=running, 2=cycling, 5=swimming) |
| Power values wrong | Remember formula: `FTP% + 1000` |
| Device won't load | Try syncing or updating Garmin firmware |

## 📚 Resources

- [Garmin FIT SDK](https://developer.garmin.com/fit)
- [Garmin Connect](https://connect.garmin.com)
- [Garmin Forums](https://forums.garmin.com)
- [FIT Protocol Spec](https://www.thisisant.com/)

## 📄 License

MIT

---

**Start creating workouts now!** 🚴‍♂️🏃‍♂️💪

For detailed instructions, see [GUIDE.md](GUIDE.md)
