/**
 * Pure JavaScript FIT File Builder for Garmin Training Workouts
 * Creates binary FIT files compatible with Garmin devices
 */

import * as fs from 'fs';

// FIT Protocol Constants
const FIT_HEADER_SIZE = 14;
const FIT_DATA_TYPE_ENUM = 0;
const FIT_DATA_TYPE_SINT8 = 1;
const FIT_DATA_TYPE_UINT8 = 2;
const FIT_DATA_TYPE_SINT16 = 131;
const FIT_DATA_TYPE_UINT16 = 132;
const FIT_DATA_TYPE_SINT32 = 133;
const FIT_DATA_TYPE_UINT32 = 134;
const FIT_DATA_TYPE_STRING = 7;
const FIT_DATA_TYPE_FLOAT32 = 136;
const FIT_DATA_TYPE_FLOAT64 = 137;

// File type enum
const FILE_TYPE_ACTIVITY = 4;
const FILE_TYPE_WORKOUT = 5;

// Sport enum
const SPORT_CYCLING = 2;

// Intensity enum
const INTENSITY_WARMUP = 1;
const INTENSITY_ACTIVE = 2;
const INTENSITY_HARD = 3;
const INTENSITY_RECOVERY = 4;

class FitBuilder {
  constructor(fileType) {
    this.fileType = fileType;
    this.messages = [];
    this.dataBuffer = Buffer.alloc(0);
  }

  addMessage(mesgType, mesgNum, fields) {
    this.messages.push({
      type: mesgType,
      num: mesgNum,
      fields: fields,
      timestamp: Math.floor(Date.now() / 1000)
    });
  }

  build() {
    // Build FIT file data section
    const dataBuffer = this._buildDataSection();
    
    // Build header
    const header = this._buildHeader(dataBuffer.length);
    
    // Build CRC (checksum)
    const crc = this._calculateCRC(dataBuffer);
    const crcBuffer = Buffer.alloc(2);
    crcBuffer.writeUInt16LE(crc, 0);
    
    // Combine all parts
    return Buffer.concat([header, dataBuffer, crcBuffer]);
  }

  _buildHeader(dataSize) {
    const header = Buffer.alloc(14);
    header.writeUInt8(14, 0);        // Header size
    header.writeUInt8(16, 1);        // Protocol version
    header.writeUInt16LE(2102, 2);   // Profile version
    header.writeUInt32LE(dataSize, 4); // Data size
    header.write('.FIT', 8, 4, 'ascii'); // Data type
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
    
    // Message header (compressed timestamp)
    const timestamp = mesg.timestamp;
    const headerByte = 0x80 | ((timestamp >> 5) & 0x1F);
    const headerBuffer = Buffer.alloc(1);
    headerBuffer.writeUInt8(headerByte, 0);
    buffer = Buffer.concat([buffer, headerBuffer]);
    
    // Field count
    const fieldBuffer = Buffer.alloc(1);
    fieldBuffer.writeUInt8(Object.keys(mesg.fields).length, 0);
    buffer = Buffer.concat([buffer, fieldBuffer]);
    
    // Fields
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
        valBuffer.writeUInt32LE(value, 0);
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

// Create FTP Workout
function createFTPWorkout() {
  const builder = new FitBuilder(FILE_TYPE_WORKOUT);
  
  // File ID Message
  builder.addMessage(0, 0, {
    0: FILE_TYPE_WORKOUT,    // type
    1: 1,                     // manufacturer (development)
    3: 12345,                 // serial_number
    4: Math.floor(Date.now() / 1000) // time_created
  });
  
  // Workout Message
  builder.addMessage(34, 34, {
    0: 'Custom FTP Training', // workout_name
    5: SPORT_CYCLING,         // sport
    6: 4                       // num_valid_steps
  });
  
  // Workout Step 1: 5 min at 50% FTP (Warmup)
  builder.addMessage(35, 35, {
    0: 'Warmup 5min 50%',           // workout_step_name
    1: INTENSITY_WARMUP,             // intensity
    2: 0,                            // duration_type (time)
    3: 300,                          // duration_value (seconds)
    4: 5,                            // target_type (power)
    5: 1050,                         // custom_target_value_low (50% FTP)
    6: 1050                          // custom_target_value_high
  });
  
  // Workout Step 2: 5 min at 75% FTP (Active)
  builder.addMessage(35, 35, {
    0: 'Main Set 5min 75%',
    1: INTENSITY_ACTIVE,
    2: 0,
    3: 300,
    4: 5,
    5: 1075,
    6: 1075
  });
  
  // Workout Step 3: 10 min at 100% FTP (Hard)
  builder.addMessage(35, 35, {
    0: 'Hard 10min 100%',
    1: INTENSITY_HARD,
    2: 0,
    3: 600,
    4: 5,
    5: 1100,
    6: 1100
  });
  
  // Workout Step 4: 5 min at 50% FTP (Recovery)
  builder.addMessage(35, 35, {
    0: 'Cool Down 5min 50%',
    1: INTENSITY_RECOVERY,
    2: 0,
    3: 300,
    4: 5,
    5: 1050,
    6: 1050
  });
  
  return builder.build();
}

// Main execution
try {
  console.log("🏋️  Creating FTP Training Workout FIT file...");
  
  const fitData = createFTPWorkout();
  const filename = 'ftp_training_workout_js.fit';
  
  fs.writeFileSync(filename, fitData);
  
  console.log(`✓ Successfully created: ${filename}`);
  console.log(`  File size: ${fitData.length} bytes`);
  console.log(`  Sport: Cycling`);
  console.log(`  Duration: 25 minutes total`);
  console.log(`  Steps:`);
  console.log(`    1. Warmup: 5 min at 50% FTP`);
  console.log(`    2. Main: 5 min at 75% FTP`);
  console.log(`    3. Hard: 10 min at 100% FTP`);
  console.log(`    4. Cool Down: 5 min at 50% FTP`);
  console.log(`\n📱 Upload to your Garmin device to use this workout!`);
  
} catch (error) {
  console.error("❌ Error creating FIT file:", error);
  process.exit(1);
}
