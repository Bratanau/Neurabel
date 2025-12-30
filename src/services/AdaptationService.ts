import { HeartRateData, AdaptationRules } from '../types';
import AudioService from './AudioService';

class AdaptationService {
  private rules: AdaptationRules = {
    lowPulse: { min: 60, max: 100, speed: 1.0, volume: 0.5 },
    mediumPulse: { min: 100, max: 140, speed: 1.2, volume: 0.7 },
    highPulse: { min: 140, speed: 1.5, volume: 1.0 },
  };

  private lastHeartRate: HeartRateData | null = null;
  private adaptationEnabled: boolean = true;
  private transitionDuration: number = 1000; // мс

  /**
   * Установка правил адаптации
   */
  setRules(rules: AdaptationRules): void {
    this.rules = rules;
  }

  /**
   * Получение текущих правил
   */
  getRules(): AdaptationRules {
    return { ...this.rules };
  }

  /**
   * Включение/выключение адаптации
   */
  setAdaptationEnabled(enabled: boolean): void {
    this.adaptationEnabled = enabled;
  }

  /**
   * Проверка, включена ли адаптация
   */
  isAdaptationEnabled(): boolean {
    return this.adaptationEnabled;
  }

  /**
   * Установка длительности перехода
   */
  setTransitionDuration(duration: number): void {
    this.transitionDuration = duration;
  }

  /**
   * Адаптация параметров музыки на основе пульса
   */
  async adaptToHeartRate(heartRateData: HeartRateData): Promise<void> {
    if (!this.adaptationEnabled) {
      return;
    }

    this.lastHeartRate = heartRateData;
    const { value: heartRate } = heartRateData;

    let targetSpeed: number;
    let targetVolume: number;

    // Определение целевых параметров на основе пульса
    if (heartRate < this.rules.lowPulse.min) {
      // Очень низкий пульс - используем минимальные значения
      targetSpeed = 0.8;
      targetVolume = 0.3;
    } else if (heartRate >= this.rules.lowPulse.min && heartRate < this.rules.lowPulse.max) {
      // Низкий пульс
      targetSpeed = this.rules.lowPulse.speed;
      targetVolume = this.rules.lowPulse.volume;
    } else if (heartRate >= this.rules.mediumPulse.min && heartRate < this.rules.mediumPulse.max) {
      // Средний пульс
      targetSpeed = this.rules.mediumPulse.speed;
      targetVolume = this.rules.mediumPulse.volume;
    } else {
      // Высокий пульс
      targetSpeed = this.rules.highPulse.speed;
      targetVolume = this.rules.highPulse.volume;
    }

    // Плавное изменение параметров
    await Promise.all([
      AudioService.setSpeedSmooth(targetSpeed, this.transitionDuration),
      AudioService.setVolumeSmooth(targetVolume, this.transitionDuration),
    ]);
  }

  /**
   * Получение последних данных пульса
   */
  getLastHeartRate(): HeartRateData | null {
    return this.lastHeartRate;
  }

  /**
   * Получение рекомендуемых параметров для текущего пульса
   */
  getRecommendedParams(heartRate: number): { speed: number; volume: number } {
    if (heartRate < this.rules.lowPulse.min) {
      return { speed: 0.8, volume: 0.3 };
    } else if (heartRate >= this.rules.lowPulse.min && heartRate < this.rules.lowPulse.max) {
      return {
        speed: this.rules.lowPulse.speed,
        volume: this.rules.lowPulse.volume,
      };
    } else if (heartRate >= this.rules.mediumPulse.min && heartRate < this.rules.mediumPulse.max) {
      return {
        speed: this.rules.mediumPulse.speed,
        volume: this.rules.mediumPulse.volume,
      };
    } else {
      return {
        speed: this.rules.highPulse.speed,
        volume: this.rules.highPulse.volume,
      };
    }
  }
}

export default new AdaptationService();

