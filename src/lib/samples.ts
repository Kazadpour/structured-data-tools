// Neutral sample data: one sensor node, two revisions, in three formats.

export const samplesA = {
  json: `{
  "node": {
    "id": "node-07",
    "revision": 1,
    "intervalSeconds": 30,
    "active": true,
    "readings": [
      { "sensor": "temperature", "unit": "C", "value": 21.4 },
      { "sensor": "humidity", "unit": "pct", "value": 48 },
      { "sensor": "pressure", "unit": "hPa", "value": 1013.2 }
    ]
  }
}`,
  xml: `<?xml version="1.0" encoding="UTF-8"?>
<node>
  <id>node-07</id>
  <revision>1</revision>
  <intervalSeconds>30</intervalSeconds>
  <active>true</active>
  <readings>
    <reading><sensor>temperature</sensor><unit>C</unit><value>21.4</value></reading>
    <reading><sensor>humidity</sensor><unit>pct</unit><value>48</value></reading>
    <reading><sensor>pressure</sensor><unit>hPa</unit><value>1013.2</value></reading>
  </readings>
</node>`,
  yaml: `node:
  id: node-07
  revision: 1
  intervalSeconds: 30
  active: true
  readings:
    - sensor: temperature
      unit: C
      value: 21.4
    - sensor: humidity
      unit: pct
      value: 48
    - sensor: pressure
      unit: hPa
      value: 1013.2
`,
};

// Changes from A: revision, interval, temperature; pressure removed, co2 added.
export const samplesB = {
  json: `{
  "node": {
    "id": "node-07",
    "revision": 2,
    "intervalSeconds": 60,
    "active": true,
    "readings": [
      { "sensor": "temperature", "unit": "C", "value": 22.1 },
      { "sensor": "humidity", "unit": "pct", "value": 48 },
      { "sensor": "co2", "unit": "ppm", "value": 612 }
    ]
  }
}`,
  xml: `<?xml version="1.0" encoding="UTF-8"?>
<node>
  <id>node-07</id>
  <revision>2</revision>
  <intervalSeconds>60</intervalSeconds>
  <active>true</active>
  <readings>
    <reading><sensor>temperature</sensor><unit>C</unit><value>22.1</value></reading>
    <reading><sensor>humidity</sensor><unit>pct</unit><value>48</value></reading>
    <reading><sensor>co2</sensor><unit>ppm</unit><value>612</value></reading>
  </readings>
</node>`,
  yaml: `node:
  id: node-07
  revision: 2
  intervalSeconds: 60
  active: true
  readings:
    - sensor: temperature
      unit: C
      value: 22.1
    - sensor: humidity
      unit: pct
      value: 48
    - sensor: co2
      unit: ppm
      value: 612
`,
};

// Flat view of the revision A readings.
export const sampleCsv = `node,sensor,unit,value
node-07,temperature,C,21.4
node-07,humidity,pct,48
node-07,pressure,hPa,1013.2
`;
