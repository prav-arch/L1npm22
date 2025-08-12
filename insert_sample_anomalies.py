#!/usr/bin/env python3
"""
Insert Sample Anomalies into ClickHouse Database
This script adds sample L1 network anomalies to make them visible in the frontend
"""

import clickhouse_connect
from datetime import datetime
import time

def insert_sample_anomalies():
    """Insert sample anomalies into ClickHouse for frontend visibility"""
    
    try:
        # Connect to ClickHouse
        client = clickhouse_connect.get_client(
            host='localhost',
            port=8123,
            username='default',
            password='',
            database='l1_anomaly_detection'
        )
        
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Connected to ClickHouse database")
        
        # Sample anomalies covering different L1 scenarios
        sample_anomalies = [
            {
                'timestamp': datetime.now(),
                'anomaly_type': 'UE_ATTACH_FAILURE',
                'severity': 'HIGH',
                'source_file': 'training_sample_1.txt',
                'description': 'UE attachment failed - RSRP below threshold (-120 dBm)',
                'confidence_score': 0.95,
                'affected_components': 'UE-MAC-DU',
                'detection_method': 'Hybrid_ML_SVM',
                'line_number': 145,
                'raw_data': 'UE_ATTACH_REQ: RSRP=-120dBm RSRQ=-15dB SINR=2dB STATUS=FAILED'
            },
            {
                'timestamp': datetime.now(),
                'anomaly_type': 'FRONTHAUL_TIMING',
                'severity': 'MEDIUM',
                'source_file': 'training_sample_2.pcap',
                'description': 'DU-RU timing violation detected - 250ms delay exceeds threshold',
                'confidence_score': 0.87,
                'affected_components': 'DU-RU-FRONTHAUL',
                'detection_method': 'Hybrid_ML_RandomForest',
                'line_number': 89,
                'raw_data': 'DU_RU_MSG: DELAY=250ms THRESHOLD=200ms STATUS=VIOLATION'
            },
            {
                'timestamp': datetime.now(),
                'anomaly_type': 'MAC_PROTOCOL_ERROR',
                'severity': 'HIGH',
                'source_file': 'training_sample_3.log',
                'description': 'MAC protocol violation - Invalid scheduling request format',
                'confidence_score': 0.92,
                'affected_components': 'MAC-SCHEDULER',
                'detection_method': 'Hybrid_ML_IsolationForest',
                'line_number': 234,
                'raw_data': 'MAC_SR_ERROR: INVALID_FORMAT RNTI=1234 BSR=CORRUPTED'
            },
            {
                'timestamp': datetime.now(),
                'anomaly_type': 'SIGNAL_QUALITY_DEGRADATION',
                'severity': 'MEDIUM',
                'source_file': 'training_sample_4.txt',
                'description': 'Signal quality degradation detected across multiple UEs',
                'confidence_score': 0.78,
                'affected_components': 'RF-SIGNAL-PROCESSING',
                'detection_method': 'Hybrid_ML_DBSCAN',
                'line_number': 67,
                'raw_data': 'SIGNAL_QUALITY: AVG_RSRP=-105dBm AVG_RSRQ=-12dB TREND=DEGRADING'
            },
            {
                'timestamp': datetime.now(),
                'anomaly_type': 'HANDOVER_FAILURE',
                'severity': 'HIGH',
                'source_file': 'training_sample_5.log',
                'description': 'Inter-cell handover failed - Target cell unreachable',
                'confidence_score': 0.89,
                'affected_components': 'HANDOVER-CONTROL',
                'detection_method': 'Hybrid_ML_Ensemble',
                'line_number': 312,
                'raw_data': 'HANDOVER_REQ: SOURCE_CELL=001 TARGET_CELL=002 STATUS=FAILED REASON=UNREACHABLE'
            },
            {
                'timestamp': datetime.now(),
                'anomaly_type': 'RESOURCE_BLOCK_EXHAUSTION',
                'severity': 'MEDIUM',
                'source_file': 'training_sample_6.txt',
                'description': 'Physical Resource Block utilization exceeded 95% threshold',
                'confidence_score': 0.82,
                'affected_components': 'SCHEDULER-PRB',
                'detection_method': 'Hybrid_ML_RandomForest',
                'line_number': 456,
                'raw_data': 'PRB_STATUS: ALLOCATED=95% AVAILABLE=5% THRESHOLD=90% STATUS=EXHAUSTED'
            }
        ]
        
        # Insert each anomaly
        for i, anomaly in enumerate(sample_anomalies, 1):
            insert_query = f"""
            INSERT INTO l1_anomaly_detection.anomalies (
                timestamp, anomaly_type, severity, source_file, description,
                confidence_score, affected_components, detection_method,
                line_number, raw_data
            ) VALUES (
                '{anomaly['timestamp']}', '{anomaly['anomaly_type']}', '{anomaly['severity']}',
                '{anomaly['source_file']}', '{anomaly['description']}', {anomaly['confidence_score']},
                '{anomaly['affected_components']}', '{anomaly['detection_method']}',
                {anomaly['line_number']}, '{anomaly['raw_data']}'
            )
            """
            
            client.command(insert_query)
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Inserted anomaly {i}/{len(sample_anomalies)}: {anomaly['anomaly_type']}")
            time.sleep(0.1)  # Small delay between inserts
        
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Successfully inserted {len(sample_anomalies)} sample anomalies")
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Sample anomalies are now visible in the frontend dashboard")
        
        # Verify insertion
        count_query = "SELECT COUNT(*) FROM l1_anomaly_detection.anomalies"
        total_count = client.query(count_query).result_rows[0][0]
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Total anomalies in database: {total_count}")
        
    except Exception as e:
        print(f"[{datetime.now().strftime('%H:%M:%S')}] ERROR: Failed to insert sample anomalies: {e}")
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Make sure ClickHouse is running and database tables are created")

if __name__ == "__main__":
    insert_sample_anomalies()