/**
 * Advanced FIT File Generator Examples
 * Demonstrates creating different workout types and activities
 */

import * as fs from 'fs';

// === BASE FIT BUILDER ===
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

// === EXAMPLE 1: HIIT Workout ===
function createHIITWorkout() {
  const builder = new FitBuilder(5);
  
  builder.addMessage(0, {
    0: 5,
    1: 1,
    3: 12345,
    4: Math.floor(Date.now() / 1000)
  });
  
  builder.addMessage(34, 34, {
    0: 'HIIT Intervals',
    5: 2,
    6: 6
  });
  
  // Warmup 3 min
  builder.addMessage(35, 35, {
    0: 'Warmup 3min 40%',
    1: 1,
    2: 0,
    3: 180,
    4: 5,
    5: 1040,
    6: 1040
  });
  
  // 8x (30s hard / 30s easy)
  for (let i = 0; i < 8; i++) {
    // Hard interval
    builder.addMessage(35, 35, {
      0: `Interval ${i + 1} Hard 30s`,
      1: 3,
      2: 0,
      3: 30,
      4: 5,
      5: 1150,
      6: 1150
    });
    
    // Easy recovery
    builder.addMessage(35, 35, {
      0: `Recovery ${i + 1} 30s`,
      1: 4,
      2: 0,
      3: 30,
      4: 5,
      5: 1050,
      6: 1050
    });
  }
  
  return builder.build();
}

// === EXAMPLE 2: Running Intervals ===
function createRunningWorkout() {
  const builder = new FitBuilder(5);
  
  builder.addMessage(0, {
    0: 5,
    1: 1,
    3: 12346,
    4: Math.floor(Date.now() / 1000)
  });
  
  builder.addMessage(34, 34, {
    0: '5K Speed Work',
    5: 1,  // Running
    6: 4
  });
  
  const steps = [
    { name: 'Warmup 1 mile easy', duration: 480, intensity: 1 },
    { name: '400m at 5K pace', duration: 80, intensity: 3 },
    { name: 'Recovery 200m', duration: 60, intensity: 4 },
    { name: 'Cool Down', duration: 300, intensity: 1 }
  ];
  
  steps.forEach((step, idx) => {
    builder.addMessage(35, 35, {
      0: step.name,
      1: step.intensity,
      2: 0,
      3: step.duration,
      4: 2,  // Pace target instead of power
      5: 300,
      6: 350
    });
  });
  
  return builder.build();
}

// === EXAMPLE 3: Long Steady Ride ===
function createSteadyRideWorkout() {
  const builder = new FitBuilder(5);
  
  builder.addMessage(0, {
    0: 5,
    1: 1,
    3: 12347,
    4: Math.floor(Date.now() / 1000)
  });
  
  builder.addMessage(34, 34, {
    0: 'Long Steady Ride',
    5: 2,  // Cycling
    6: 1
  });
  
  // Single 2-hour step at 75% FTP
  builder.addMessage(35, 35, {
    0: 'Steady 2 hours at 75%',
    1: 2,
    2: 0,
    3: 7200,  // 2 hours in seconds
    4: 5,
    5: 1075,
    6: 1075
  });
  
  return builder.build();
}

// === UTILITY FUNCTIONS ===

function saveFile(filename, data) {
  fs.writeFileSync(filename, data);
  console.log(`  ✓ ${filename} (${data.length} bytes)`);
}

// === MAIN: Generate all examples ===
console.log('📚 Generating Advanced FIT File Examples\n');

try {
  console.log('1️⃣  HIIT Intervals Workout');
  saveFile('hiit_intervals.fit', createHIITWorkout());
  
  console.log('\n2️⃣  Running 5K Workout');
  saveFile('running_5k.fit', createRunningWorkout());
  
  console.log('\n3️⃣  Long Steady Ride');
  saveFile('long_steady_ride.fit', createSteadyRideWorkout());
  
  console.log('\n✅ All example files created successfully!');
  console.log('\nUpload these .fit files to your Garmin device:');
  console.log('  1. Connect device via USB');
  console.log('  2. Copy files to /Workouts folder');
  console.log('  3. Disconnect and sync');
  
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
