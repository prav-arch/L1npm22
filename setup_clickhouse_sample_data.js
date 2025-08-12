import clickhouse from './server/clickhouse.js';

async function setupClickHouseSampleData() {
  try {
    console.log('Setting up ClickHouse database with sample data...');
    
    // Create tables if they don't exist
    await clickhouse.createTablesIfNotExist();
    
    // Sample anomaly data
    const sampleAnomalies = [
      {
        id: 1,
        file_path: 'training_sample_1.txt',
        file_type: 'TEXT',
        line_number: 145,
        anomaly_type: 'UE_ATTACH_FAILURE',
        severity: 'high',
        description: 'UE attachment failed - RSRP below threshold (-120 dBm)',
        details: JSON.stringify({
          rsrp: -120,
          rsrq: -15,
          sinr: 2,
          status: "FAILED",
          detection_method: "Hybrid_ML_SVM"
        }),
        ue_id: 'UE-001',
        du_mac: '00:1A:2B:3C:4D:5E',
        ru_mac: null,
        status: 'active'
      },
      {
        id: 2,
        file_path: 'training_sample_2.pcap',
        file_type: 'PCAP',
        line_number: 89,
        anomaly_type: 'FRONTHAUL_TIMING',
        severity: 'medium',
        description: 'DU-RU timing violation detected - 250ms delay exceeds threshold',
        details: JSON.stringify({
          delay_ms: 250,
          threshold_ms: 200,
          violation_type: "timing",
          detection_method: "Hybrid_ML_RandomForest"
        }),
        ue_id: null,
        du_mac: '00:2B:3C:4D:5E:6F',
        ru_mac: '00:3C:4D:5E:6F:70',
        status: 'active'
      },
      {
        id: 3,
        file_path: 'training_sample_3.log',
        file_type: 'TEXT',
        line_number: 234,
        anomaly_type: 'MAC_PROTOCOL_ERROR',
        severity: 'high',
        description: 'MAC protocol violation - Invalid scheduling request format',
        details: JSON.stringify({
          rnti: 1234,
          bsr_status: "CORRUPTED",
          error_code: "INVALID_FORMAT",
          detection_method: "Hybrid_ML_IsolationForest"
        }),
        ue_id: null,
        du_mac: '00:4D:5E:6F:70:81',
        ru_mac: null,
        status: 'active'
      },
      {
        id: 4,
        file_path: 'training_sample_4.txt',
        file_type: 'TEXT',
        line_number: 67,
        anomaly_type: 'SIGNAL_QUALITY_DEGRADATION',
        severity: 'medium',
        description: 'Signal quality degradation detected across multiple UEs',
        details: JSON.stringify({
          avg_rsrp: -105,
          avg_rsrq: -12,
          trend: "DEGRADING",
          affected_ues: 3,
          detection_method: "Hybrid_ML_DBSCAN"
        }),
        ue_id: 'UE-002,UE-003,UE-004',
        du_mac: null,
        ru_mac: null,
        status: 'active'
      },
      {
        id: 5,
        file_path: 'training_sample_5.log',
        file_type: 'TEXT',
        line_number: 312,
        anomaly_type: 'HANDOVER_FAILURE',
        severity: 'high',
        description: 'Inter-cell handover failed - Target cell unreachable',
        details: JSON.stringify({
          source_cell: "001",
          target_cell: "002",
          failure_reason: "UNREACHABLE",
          detection_method: "Hybrid_ML_Ensemble"
        }),
        ue_id: 'UE-005',
        du_mac: '00:5E:6F:70:81:92',
        ru_mac: null,
        status: 'active'
      },
      {
        id: 6,
        file_path: 'training_sample_6.txt',
        file_type: 'TEXT',
        line_number: 456,
        anomaly_type: 'RESOURCE_BLOCK_EXHAUSTION',
        severity: 'medium',
        description: 'Physical Resource Block utilization exceeded 95% threshold',
        details: JSON.stringify({
          prb_allocated: 95,
          prb_available: 5,
          threshold: 90,
          status: "EXHAUSTED",
          detection_method: "Hybrid_ML_RandomForest"
        }),
        ue_id: null,
        du_mac: null,
        ru_mac: null,
        status: 'active'
      }
    ];
    
    // Insert sample anomalies
    await clickhouse.insert('anomalies', sampleAnomalies);
    console.log(`✅ Inserted ${sampleAnomalies.length} sample anomalies into ClickHouse`);
    
    // Sample processed files
    const sampleFiles = [
      {
        id: 1,
        filename: 'sample_pcap_1.pcap',
        file_type: 'PCAP',
        file_size: 1024000,
        status: 'completed',
        processing_start: new Date('2025-08-12T04:30:00Z'),
        processing_end: new Date('2025-08-12T04:35:00Z'),
        anomalies_found: 2
      },
      {
        id: 2,
        filename: 'ue_events_log.txt',
        file_type: 'TEXT',
        file_size: 512000,
        status: 'completed',
        processing_start: new Date('2025-08-12T04:40:00Z'),
        processing_end: new Date('2025-08-12T04:42:00Z'),
        anomalies_found: 4
      }
    ];
    
    await clickhouse.insert('processed_files', sampleFiles);
    console.log(`✅ Inserted ${sampleFiles.length} sample processed files into ClickHouse`);
    
    // Sample sessions
    const sampleSessions = [
      {
        id: 1,
        session_name: 'L1_Analysis_Session_1',
        packets_analyzed: 15000,
        anomalies_detected: 6,
        start_time: new Date('2025-08-12T04:30:00Z'),
        end_time: new Date('2025-08-12T04:45:00Z'),
        status: 'completed'
      }
    ];
    
    await clickhouse.insert('sessions', sampleSessions);
    console.log(`✅ Inserted ${sampleSessions.length} sample sessions into ClickHouse`);
    
    // Sample metrics
    const sampleMetrics = [
      {
        id: 1,
        metric_name: 'total_anomalies',
        metric_value: 6,
        metric_type: 'count'
      },
      {
        id: 2,
        metric_name: 'detection_rate',
        metric_value: 85.5,
        metric_type: 'percentage'
      }
    ];
    
    await clickhouse.insert('metrics', sampleMetrics);
    console.log(`✅ Inserted ${sampleMetrics.length} sample metrics into ClickHouse`);
    
    console.log('🎉 ClickHouse database setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error setting up ClickHouse sample data:', error);
  }
}

// Run the setup
setupClickHouseSampleData();