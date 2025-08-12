import { createClient, ClickHouseClient } from '@clickhouse/client';

class ClickHouseDB {
  private client: ClickHouseClient;

  constructor() {
    // ClickHouse client configuration - supports both local and remote
    this.client = createClient({
      url: process.env.CLICKHOUSE_URL || process.env.CLICKHOUSE_HOST || 'http://localhost:8123',
      username: process.env.CLICKHOUSE_USER || 'default',
      password: process.env.CLICKHOUSE_PASSWORD || '',
      database: process.env.CLICKHOUSE_DATABASE || 'l1_anomaly_detection',
    });
  }

  async query(sql: string, params: any[] = []) {
    try {
      const result = await this.client.query({
        query: sql,
        query_params: params,
      });
      return await result.json();
    } catch (error) {
      console.error('ClickHouse Query Error:', error);
      throw error;
    }
  }

  async insert(table: string, data: any[]) {
    try {
      await this.client.insert({
        table,
        values: data,
        format: 'JSONEachRow',
      });
      console.log(`Inserted ${data.length} records into ${table}`);
    } catch (error) {
      console.error('ClickHouse Insert Error:', error);
      throw error;
    }
  }

  async command(sql: string) {
    try {
      await this.client.command({ query: sql });
      console.log('ClickHouse command executed successfully');
    } catch (error) {
      console.error('ClickHouse Command Error:', error);
      throw error;
    }
  }

  async createTablesIfNotExist() {
    const createAnomaliesTable = `
      CREATE TABLE IF NOT EXISTS anomalies (
        id UInt64,
        file_path String,
        file_type Enum8('PCAP' = 1, 'TEXT' = 2),
        line_number UInt32,
        anomaly_type String,
        severity Enum8('low' = 1, 'medium' = 2, 'high' = 3, 'critical' = 4),
        description String,
        details String,
        ue_id Nullable(String),
        du_mac Nullable(String),
        ru_mac Nullable(String),
        timestamp DateTime DEFAULT now(),
        status Enum8('active' = 1, 'resolved' = 2, 'ignored' = 3)
      ) ENGINE = MergeTree()
      ORDER BY (timestamp, severity, anomaly_type)
      PARTITION BY toYYYYMM(timestamp);
    `;

    const createProcessedFilesTable = `
      CREATE TABLE IF NOT EXISTS processed_files (
        id UInt64,
        filename String,
        file_type String,
        file_size UInt64,
        status String,
        processing_start DateTime,
        processing_end Nullable(DateTime),
        anomalies_found UInt32 DEFAULT 0,
        error_message Nullable(String),
        timestamp DateTime DEFAULT now()
      ) ENGINE = MergeTree()
      ORDER BY (timestamp, status)
      PARTITION BY toYYYYMM(timestamp);
    `;

    const createSessionsTable = `
      CREATE TABLE IF NOT EXISTS sessions (
        id UInt64,
        session_name String,
        packets_analyzed UInt64,
        anomalies_detected UInt32,
        start_time DateTime,
        end_time Nullable(DateTime),
        status String,
        timestamp DateTime DEFAULT now()
      ) ENGINE = MergeTree()
      ORDER BY (timestamp, status)
      PARTITION BY toYYYYMM(timestamp);
    `;

    const createMetricsTable = `
      CREATE TABLE IF NOT EXISTS metrics (
        id UInt64,
        metric_name String,
        metric_value Float64,
        metric_type String,
        timestamp DateTime DEFAULT now()
      ) ENGINE = MergeTree()
      ORDER BY (timestamp, metric_name)
      PARTITION BY toYYYYMM(timestamp);
    `;

    try {
      await this.command(createAnomaliesTable);
      await this.command(createProcessedFilesTable);
      await this.command(createSessionsTable);
      await this.command(createMetricsTable);
      console.log('All ClickHouse tables created successfully');
    } catch (error) {
      console.error('Error creating ClickHouse tables:', error);
      throw error;
    }
  }

  getClient(): ClickHouseClient {
    return this.client;
  }

  async close() {
    await this.client.close();
  }
}

export const clickhouse = new ClickHouseDB();
export default clickhouse;