import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Button, ActivityIndicator, List } from 'react-native-paper';
import BLEService from '../services/BLEService';
import { HeartRateData, BLEDevice } from '../types';

interface HeartRateMonitorProps {
  onHeartRateUpdate: (data: HeartRateData) => void;
}

const HeartRateMonitor: React.FC<HeartRateMonitorProps> = ({ onHeartRateUpdate }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [devices, setDevices] = useState<BLEDevice[]>([]);
  const [currentHeartRate, setCurrentHeartRate] = useState<HeartRateData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Инициализация BLE с задержкой, чтобы избежать ошибок при первом рендере
    const timer = setTimeout(() => {
      initializeBLE();
    }, 100);
    
    return () => {
      clearTimeout(timer);
      BLEService.disconnect().catch(() => {
        // Игнорируем ошибки при отключении
      });
    };
  }, []);

  const initializeBLE = async () => {
    try {
      await BLEService.initialize();
      BLEService.setHeartRateCallback((data: HeartRateData) => {
        setCurrentHeartRate(data);
        onHeartRateUpdate(data);
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Ошибка инициализации BLE: ${errorMessage}`);
      console.error('BLE initialization error:', err);
    }
  };

  const handleScan = async () => {
    setIsScanning(true);
    setError(null);
    try {
      const foundDevices = await BLEService.scanForDevices();
      setDevices(foundDevices.map(device => ({
        id: device.id,
        name: device.name || 'Неизвестное устройство',
        rssi: device.rssi,
      })));
    } catch (err) {
      setError(`Ошибка сканирования: ${err}`);
    } finally {
      setIsScanning(false);
    }
  };

  const handleConnect = async (deviceId: string) => {
    setIsConnecting(true);
    setError(null);
    try {
      await BLEService.connectToDevice(deviceId);
      setIsConnected(true);
    } catch (err) {
      setError(`Ошибка подключения: ${err}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await BLEService.disconnect();
      setIsConnected(false);
      setCurrentHeartRate(null);
    } catch (err) {
      setError(`Ошибка отключения: ${err}`);
    }
  };

  const getStatusColor = (status?: 'normal' | 'high' | 'low') => {
    switch (status) {
      case 'high':
        return '#f44336';
      case 'low':
        return '#2196f3';
      default:
        return '#4caf50';
    }
  };

  return (
    <Card style={styles.card}>
      <Card.Title title="Пульсометр" />
      <Card.Content>
        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        {!isConnected ? (
          <>
            <Button
              mode="contained"
              onPress={handleScan}
              loading={isScanning}
              disabled={isScanning}
              style={styles.button}
            >
              {isScanning ? 'Сканирование...' : 'Найти устройства'}
            </Button>

            {devices.length > 0 && (
              <View style={styles.devicesList}>
                {devices.map((device) => (
                  <List.Item
                    key={device.id}
                    title={device.name}
                    description={`RSSI: ${device.rssi || 'N/A'}`}
                    right={() => (
                      <Button
                        mode="outlined"
                        onPress={() => handleConnect(device.id)}
                        loading={isConnecting}
                        disabled={isConnecting}
                      >
                        Подключить
                      </Button>
                    )}
                  />
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.heartRateContainer}>
              <Text style={styles.heartRateLabel}>Пульс</Text>
              <Text
                style={[
                  styles.heartRateValue,
                  { color: getStatusColor(currentHeartRate?.status) },
                ]}
              >
                {currentHeartRate?.value || '--'} bpm
              </Text>
              <Text style={styles.heartRateStatus}>
                {currentHeartRate?.status === 'high' && 'Высокий'}
                {currentHeartRate?.status === 'low' && 'Низкий'}
                {currentHeartRate?.status === 'normal' && 'Нормальный'}
              </Text>
            </View>

            <Button
              mode="outlined"
              onPress={handleDisconnect}
              style={styles.button}
            >
              Отключить
            </Button>
          </>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  button: {
    marginTop: 8,
  },
  devicesList: {
    marginTop: 16,
  },
  heartRateContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  heartRateLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  heartRateValue: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  heartRateStatus: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    color: '#f44336',
    marginBottom: 8,
  },
});

export default HeartRateMonitor;

