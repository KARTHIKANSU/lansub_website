/**
 * Lansub Industrial IIoT Data Acquisition Architecture
 *
 * Pipeline:
 * Physical Equipment -> Sensors -> PLC/RTU -> Edge Gateway -> MQTT/OPC-UA ->
 * Time-Series DB -> Digital Twin State Engine -> Physics Anomaly Engine ->
 * Lansub Sovereign SLM -> Operations Dashboard
 *
 * Swap `SimulatedTelemetryConnector` for production `OpcUaConnector`, `ModbusTcpConnector`,
 * `MqttWebSocketBridge`, or `SiemensS7Connector` without modifying UI components.
 */

export type IndustrialProtocol = 'OPC UA' | 'Modbus TCP' | 'MQTT' | 'Siemens PLC' | 'Historian' | 'REST';

export interface NormalizedTelemetrySample {
  timestamp: string;
  assetId: string;
  sensorId: string;
  tag: string;
  category: string;
  value: number;
  unit: string;
  protocol: IndustrialProtocol;
  quality: 'GOOD' | 'UNCERTAIN' | 'BAD';
  isSimulated: boolean;
}

export interface IndustrialConnector {
  readonly protocol: IndustrialProtocol;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  subscribe(assetIds: string[], onSample: (sample: NormalizedTelemetrySample) => void): () => void;
}

export class OpcUaConnectorConfig {
  constructor(
    public readonly endpointUrl: string, // e.g., opc.tcp://10.20.4.15:4840
    public readonly securityPolicy: 'Basic256Sha256' = 'Basic256Sha256',
    public readonly publishingIntervalMs = 500
  ) {}
}

export class ModbusTcpConnectorConfig {
  constructor(
    public readonly host: string,
    public readonly port = 502,
    public readonly unitId = 1,
    public readonly pollIntervalMs = 1000
  ) {}
}

export class MqttBrokerConfig {
  constructor(
    public readonly wsUrl: string, // e.g., wss://edge-broker.plant.local:8084/mqtt
    public readonly topicPrefix = 'lansub/plant04/telemetry/#'
  ) {}
}

export class SiemensS7Config {
  constructor(
    public readonly plcIp: string,
    public readonly rack = 0,
    public readonly slot = 1
  ) {}
}

/**
 * Simulated Telemetry Connector used for interactive demonstrations.
 * Explicitly flags `isSimulated: true` on every packet so simulated data is never
 * misrepresented as live plant telemetry.
 */
export class SimulatedTelemetryConnector implements IndustrialConnector {
  public readonly protocol: IndustrialProtocol = 'MQTT';
  private timer: ReturnType<typeof setInterval> | null = null;

  async connect(): Promise<void> {
    // No external socket needed in simulated demo mode
  }

  async disconnect(): Promise<void> {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  subscribe(assetIds: string[], onSample: (sample: NormalizedTelemetrySample) => void): () => void {
    this.timer = setInterval(() => {
      const now = new Date().toISOString();
      if (assetIds.includes('C-204')) {
        onSample({
          timestamp: now,
          assetId: 'C-204',
          sensorId: 'VT-204A',
          tag: 'VT-204A.RMS',
          category: 'Vibration',
          value: Number((6.8 + (Math.random() - 0.5) * 0.18).toFixed(2)),
          unit: 'mm/s',
          protocol: 'OPC UA',
          quality: 'GOOD',
          isSimulated: true,
        });
      }
    }, 2000);

    return () => {
      void this.disconnect();
    };
  }
}
