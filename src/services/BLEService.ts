import { BleManager, Device } from 'react-native-ble-plx';
import { HeartRateData } from '../types';

// Heart Rate Service UUID
const HEART_RATE_SERVICE_UUID = '0000180d-0000-1000-8000-00805f9b34fb';
// Heart Rate Measurement Characteristic UUID
const HEART_RATE_MEASUREMENT_CHARACTERISTIC_UUID = '00002a37-0000-1000-8000-00805f9b34fb';

class BLEService {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private heartRateCallback: ((data: HeartRateData) => void) | null = null;

  constructor() {
    this.manager = new BleManager();
  }

  /**
   * Инициализация BLE менеджера
   */
  initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const subscription = this.manager.onStateChange((state) => {
        if (state === 'PoweredOn') {
          subscription.remove();
          resolve();
        } else if (state === 'Unsupported' || state === 'Unauthorized') {
          subscription.remove();
          reject(new Error(`Bluetooth не поддерживается или не авторизован: ${state}`));
        }
      });
    });
  }

  /**
   * Сканирование пульсометров
   */
  async scanForDevices(): Promise<Device[]> {
    return new Promise((resolve, reject) => {
      const devices: Device[] = [];
      const timeout = setTimeout(() => {
        this.manager.stopDeviceScan();
        resolve(devices);
      }, 10000); // 10 секунд сканирования

      this.manager.startDeviceScan(
        [HEART_RATE_SERVICE_UUID],
        null,
        (error, device) => {
          if (error) {
            clearTimeout(timeout);
            this.manager.stopDeviceScan();
            reject(error);
            return;
          }

          if (device && !devices.find(d => d.id === device.id)) {
            devices.push(device);
          }
        }
      );
    });
  }

  /**
   * Подключение к устройству
   */
  async connectToDevice(deviceId: string): Promise<void> {
    try {
      this.connectedDevice = await this.manager.connectToDevice(deviceId);
      await this.connectedDevice.discoverAllServicesAndCharacteristics();
      
      // Подписка на обновления пульса
      await this.subscribeToHeartRate();
    } catch (error) {
      throw new Error(`Ошибка подключения: ${error}`);
    }
  }

  /**
   * Подписка на обновления пульса
   */
  private async subscribeToHeartRate(): Promise<void> {
    if (!this.connectedDevice) {
      throw new Error('Устройство не подключено');
    }

    try {
      await this.connectedDevice.monitorCharacteristicForService(
        HEART_RATE_SERVICE_UUID,
        HEART_RATE_MEASUREMENT_CHARACTERISTIC_UUID,
        (error, characteristic) => {
          if (error) {
            console.error('Ошибка чтения пульса:', error);
            return;
          }

          if (characteristic && characteristic.value) {
            const heartRate = this.parseHeartRate(characteristic.value);
            if (heartRate !== null && this.heartRateCallback) {
              const status = this.getHeartRateStatus(heartRate);
              this.heartRateCallback({
                value: heartRate,
                timestamp: new Date(),
                status,
              });
            }
          }
        }
      );
    } catch (error) {
      throw new Error(`Ошибка подписки на пульс: ${error}`);
    }
  }

  /**
   * Парсинг данных пульса из BLE
   */
  private parseHeartRate(data: string): number | null {
    try {
      // Конвертируем base64 в массив байтов
      const binaryString = atob(data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      if (bytes.length < 2) {
        return null;
      }

      // Первый байт содержит флаги
      const flags = bytes[0];
      // Проверяем, есть ли 16-битное значение
      const is16Bit = (flags & 0x01) !== 0;

      if (is16Bit && bytes.length >= 3) {
        // 16-битное значение (little-endian)
        return bytes[1] | (bytes[2] << 8);
      } else if (bytes.length >= 2) {
        // 8-битное значение
        return bytes[1];
      }

      return null;
    } catch (error) {
      console.error('Ошибка парсинга пульса:', error);
      return null;
    }
  }

  /**
   * Определение статуса пульса
   */
  private getHeartRateStatus(heartRate: number): 'normal' | 'high' | 'low' {
    if (heartRate < 60) return 'low';
    if (heartRate > 140) return 'high';
    return 'normal';
  }

  /**
   * Установка callback для получения данных пульса
   */
  setHeartRateCallback(callback: (data: HeartRateData) => void): void {
    this.heartRateCallback = callback;
  }

  /**
   * Отключение от устройства
   */
  async disconnect(): Promise<void> {
    if (this.connectedDevice) {
      try {
        await this.connectedDevice.cancelConnection();
        this.connectedDevice = null;
        this.heartRateCallback = null;
      } catch (error) {
        console.error('Ошибка отключения:', error);
      }
    }
  }

  /**
   * Проверка подключения
   */
  isConnected(): boolean {
    return this.connectedDevice !== null;
  }

  /**
   * Получение подключенного устройства
   */
  getConnectedDevice(): Device | null {
    return this.connectedDevice;
  }

  /**
   * Очистка ресурсов
   */
  destroy(): void {
    this.manager.destroy();
  }
}

export default new BLEService();

