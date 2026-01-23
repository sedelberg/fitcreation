/**
 * FIT Workout Builder Utility
 * Easy-to-use API for creating custom workouts without dealing with raw FIT protocol
 */

import * as fs from 'fs';

// Constants
const FILE_TYPE_WORKOUT = 5;
const INTENSITY = {
  WARMUP: 1,
  ACTIVE: 2,
  HARD: 3,
  RECOVERY: 4
};

const SPORT = {
  CYCLING: 2,
  RUNNING: 1,
  SWIMMING: 5
};

const TARGET_TYPE = {
  POWER: 5,
  PACE: 2,
  HEART_RATE: 1
};

class WorkoutBuilder {
  constructor(workoutName = 'Untitled Workout', sport = SPORT.CYCLING) {
    this.workoutName = workoutName;
    this.sport = sport;
    this.steps = [];
  }

  addStep(config) {
    const step = {
      name: config.name || 'Step',
      duration: config.duration || 300,
      intensity: config.intensity || INTENSITY.ACTIVE,
      targetType: config.targetType || TARGET_TYPE.POWER,
      targetLow: config.targetLow || 1100,
      targetHigh: config.targetHigh || 1100
    };
    this.steps.push(step);
    return this;
  }

  // Convenience methods for adding steps
  addWarmup(durationSec = 300, ftpPercent = 50) {
    return this.addStep({
      name: `Warmup ${durationSec}s`,
      duration: durationSec,
      intensity: INTENSITY.WARMUP,
      targetType: TARGET_TYPE.POWER,
      targetLow: ftpPercent + 1000,
      targetHigh: ftpPercent + 1000
    });
  }

  addInterval(durationSec, ftpPercent, intensity = INTENSITY.HARD) {
    return this.addStep({
      name: `Interval ${durationSec}s`,
      duration: durationSec,
      intensity: intensity,
      targetType: TARGET_TYPE.POWER,
      targetLow: ftpPercent + 1000,
      targetHigh: ftpPercent + 1000
    });
  }

  addRecovery(durationSec = 300, ftpPercent = 50) {
    return this.addStep({
      name: `Recovery ${durationSec}s`,
      duration: durationSec,
      intensity: INTENSITY.RECOVERY,
      targetType: TARGET_TYPE.POWER,
      targetLow: ftpPercent + 1000,
      targetHigh: ftpPercent + 1000
    });
  }

  addCooldown(durationSec = 300, ftpPercent = 40) {
    return this.addStep({
      name: `Cooldown ${durationSec}s`,
      duration: durationSec,
      intensity: INTENSITY.RECOVERY,
      targetType: TARGET_TYPE.POWER,
      targetLow: ftpPercent + 1000,
      targetHigh: ftpPercent + 1000
    });
  }

  build() {
    const builder = new FitBuilder(FILE_TYPE_WORKOUT);
    
    // File ID
    builder.addMessage(0, {
      0: FILE_TYPE_WORKOUT,
      1: 1,
      3: Math.floor(Math.random() * 100000),
      4: Math.floor(Date.now() / 1000)
    });
    
    // Workout header
    builder.addMessage(34, 34, {
      0: this.workoutName,
      5: this.sport,
      6: this.steps.length
    });
    
    // Add all steps
    this.steps.forEach(step => {
      builder.addMessage(35, 35, {
        0: step.name,
        1: step.intensity,
        2: 0,
        3: step.duration,
        4: step.targetType,
        5: step.targetLow,
        6: step.targetHigh
      });
    });
    
    return builder.build();
  }

  save(filename) {
    const data = this.build();
    fs.writeFileSync(filename, data);
    console.log(`✓ ${filename} (${data.length} bytes)`);
    console.log(`  Workout: ${this.workoutName}`);
    console.log(`  Steps: ${this.steps.length}`);
    return filename;
  }

  printSummary() {
    console.log(`\n📋 Workout: ${this.workoutName}`);
    console.log(`Sport: ${Object.keys(SPORT).find(key => SPORT[key] === this.sport)}`);
    console.log('Steps:');
    let totalDuration = 0;
    this.steps.forEach((step, idx) => {
      const intensityName = Object.keys(INTENSITY).find(key => INTENSITY[key] === step.intensity);
      console.log(`  ${idx + 1}. ${step.name} - ${step.duration}s (${intensityName})`);
      totalDuration += step.duration;
    });
    console.log(`Total Duration: ${Math.floor(totalDuration / 60)} min ${totalDuration % 60} sec\n`);
  }
}

// Base FIT Builder (minimal version for this utility)
class FitBuilder {
  constructor(fileType) {
    this.fileType = fileType;
    this.messages = [];
  }

  addMessage(mesgType, fields) {
    this.messages.push({
      type: mesgType,
      fields: fields,
      timestamp: Math.floor(Date.now() / 1000)
    });
  }

  build() {
    const dataBuffer = this._buildDataSection();
    const header = this._buildHeader(dataBuffer.length);
    const crc = this._calculateCRC(dataBuffer);
    const crcBuffer = Buffer.alloc(2);
    crcBuffer.writeUInt16LE(crc, 0);
    return Buffer.concat([header, dataBuffer, crcBuffer]);
  }

  _buildHeader(dataSize) {
    const header = Buffer.alloc(14);
    header.writeUInt8(14, 0);
    header.writeUInt8(16, 1);
    header.writeUInt16LE(2102, 2);
    header.writeUInt32LE(dataSize, 4);
    header.write('.FIT', 8, 4, 'ascii');
    return header;
  }

  _buildDataSection() {
    let buffer = Buffer.alloc(0);
    for (const mesg of this.messages) {
      const mesgBuffer = this._buildMessage(mesg);
      buffer = Buffer.concat([buffer, mesgBuffer]);
    }
    return buffer;
  }

  _buildMessage(mesg) {
    let buffer = Buffer.alloc(0);
    const timestamp = mesg.timestamp;
    const headerByte = 0x80 | ((timestamp >> 5) & 0x1F);
    const headerBuffer = Buffer.alloc(1);
    headerBuffer.writeUInt8(headerByte, 0);
    buffer = Buffer.concat([buffer, headerBuffer]);

    const fieldBuffer = Buffer.alloc(1);
    fieldBuffer.writeUInt8(Object.keys(mesg.fields).length, 0);
    buffer = Buffer.concat([buffer, fieldBuffer]);

    for (const [fieldNum, fieldValue] of Object.entries(mesg.fields)) {
      const fieldDataBuffer = this._buildField(fieldNum, fieldValue);
      buffer = Buffer.concat([buffer, fieldDataBuffer]);
    }
    return buffer;
  }

  _buildField(fieldNum, value) {
    const fieldBuffer = Buffer.alloc(1);
    fieldBuffer.writeUInt8(parseInt(fieldNum), 0);
    
    if (typeof value === 'string') {
      const strBuffer = Buffer.from(value + '\0', 'utf8');
      return Buffer.concat([fieldBuffer, strBuffer]);
    } else if (typeof value === 'number') {
      const valBuffer = Buffer.alloc(4);
      if (Number.isInteger(value)) {
        if (value < 0) {
          valBuffer.writeInt32LE(value, 0);
        } else {
          valBuffer.writeUInt32LE(value, 0);
        }
      } else {
        valBuffer.writeFloatLE(value, 0);
      }
      return Buffer.concat([fieldBuffer, valBuffer]);
    }
    return fieldBuffer;
  }

  _calculateCRC(buffer) {
    let crc = 0;
    const table = this._getCRCTable();
    for (let i = 0; i < buffer.length; i++) {
      crc = (table[(crc ^ buffer[i]) & 0xFF] ^ (crc >> 8)) & 0xFFFF;
    }
    return crc;
  }

  _getCRCTable() {
    const table = [];
    for (let i = 0; i < 256; i++) {
      let crc = i;
      for (let j = 0; j < 8; j++) {
        if (crc & 1) {
          crc = (0xCC01 ^ (crc >> 1)) & 0xFFFF;
        } else {
          crc = (crc >> 1) & 0xFFFF;
        }
      }
      table[i] = crc;
    }
    return table;
  }
}

// ===== USAGE EXAMPLES =====

console.log('🏋️  FIT Workout Builder Examples\n');

// Example 1: Sweet Spot Workout
const sweetSpot = new WorkoutBuilder('Sweet Spot Session', SPORT.CYCLING);
sweetSpot
  .addWarmup(300, 50)
  .addInterval(1200, 85, INTENSITY.ACTIVE)
  .addRecovery(300, 60)
  .addInterval(1200, 85, INTENSITY.ACTIVE)
  .addRecovery(300, 60)
  .addInterval(1200, 85, INTENSITY.ACTIVE)
  .addCooldown(300, 50);

sweetSpot.printSummary();
sweetSpot.save('sweet_spot.fit');

// Example 2: VO2 Max Intervals
const vo2Max = new WorkoutBuilder('VO2 Max Intervals', SPORT.CYCLING);
vo2Max
  .addWarmup(600, 50);

// Add 6 repeats of 3min hard / 3min easy
for (let i = 0; i < 6; i++) {
  vo2Max
    .addInterval(180, 120, INTENSITY.HARD)
    .addRecovery(180, 60, INTENSITY.RECOVERY);
}

vo2Max.addCooldown(300, 40);
vo2Max.printSummary();
vo2Max.save('vo2_max.fit');

// Example 3: Custom Threshold Workout
const threshold = new WorkoutBuilder('Threshold Effort', SPORT.CYCLING);
threshold
  .addWarmup(900, 50)
  .addStep({
    name: '20 min FTP effort',
    duration: 1200,
    intensity: INTENSITY.HARD,
    targetType: TARGET_TYPE.POWER,
    targetLow: 1100,
    targetHigh: 1100
  })
  .addCooldown(600, 50);

threshold.printSummary();
threshold.save('threshold.fit');

console.log('✅ All custom workouts created!');
