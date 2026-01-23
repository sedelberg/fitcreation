/**
 * JavaScript FIT Activity File Generator
 * Creates cycling activity files with GPS, power, and heart rate data
 */

import * as fs from 'fs';

// FIT Constants
const FILE_TYPE_ACTIVITY = 4;
const SPORT_CYCLING = 2;

class ActivityFitBuilder {
  constructor() {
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
        // Handle signed integers properly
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

function createSampleActivity() {
  const builder = new ActivityFitBuilder();
  
  // File ID
  builder.addMessage(0, {
    0: FILE_TYPE_ACTIVITY,
    1: 1,
    3: 123456789,
    4: Math.floor(Date.now() / 1000)
  });
  
  // Session (high-level summary)
  builder.addMessage(18, {
    0: Math.floor(Date.now() / 1000),
    5: SPORT_CYCLING,
    7: 3600000,
    8: 3600000,
    9: 42195,
    10: 155,
    11: 12.5,
    13: 175,
    14: 280,
    15: 450,
    19: 200
  });
  
  // Lap summary
  builder.addMessage(19, {
    0: Math.floor(Date.now() / 1000),
    1: 0,
    2: 3600000,
    3: 3600000,
    4: 42195,
    5: 155,
    6: 12.5,
    8: 175,
    9: 280,
    10: 450
  });
  
  // Record data points (60 records for 1-hour activity)
  let timestamp = Math.floor(Date.now() / 1000);
  let distance = 0;
  let latitude = 37.7749;
  let longitude = -122.4194;
  
  for (let i = 0; i < 60; i++) {
    distance += 703;
    
    builder.addMessage(20, {
      0: timestamp,
      1: Math.floor(latitude * 11930464.7111),
      2: Math.floor(longitude * 11930464.7111),
      3: distance,
      4: 85 + Math.floor(Math.random() * 10 - 5),
      5: 280 + Math.floor(Math.random() * 50 - 25),
      6: 155 + Math.floor(Math.random() * 10 - 5)
    });
    
    timestamp += 60;
    latitude += 0.0001;
    longitude -= 0.00015;
  }
  
  return builder.build();
}

try {
  console.log("🚴 Creating cycling activity FIT file...");
  const fitData = createSampleActivity();
  const filename = 'cycling_activity.fit';
  fs.writeFileSync(filename, fitData);
  
  console.log(`✓ Successfully created: ${filename}`);
  console.log(`  File size: ${fitData.length} bytes`);
  console.log(`  Activity type: Cycling`);
  console.log(`  Duration: 1 hour`);
  console.log(`  Distance: 42.2 km`);
  
} catch (error) {
  console.error("❌ Error:", error);
  process.exit(1);
}
