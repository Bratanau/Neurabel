import TrackPlayer, {
  Capability,
  State,
  Event,
  Track,
} from 'react-native-track-player';
import { AudioState } from '../types';

class AudioService {
  private isInitialized: boolean = false;
  private currentState: AudioState = {
    isPlaying: false,
    currentSpeed: 1.0,
    currentVolume: 0.5,
    currentTrack: null,
  };

  /**
   * Инициализация TrackPlayer
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    await TrackPlayer.setupPlayer();
    
    // Настройка возможностей плеера
    await TrackPlayer.updateOptions({
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.Stop,
        Capability.SeekTo,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.Stop,
      ],
    });

    // Подписка на события
    TrackPlayer.addEventListener(Event.PlaybackState, this.handlePlaybackStateChange.bind(this));

    this.isInitialized = true;
  }

  /**
   * Обработка изменения состояния воспроизведения
   */
  private handlePlaybackStateChange(data: { state: State }): void {
    this.currentState.isPlaying = data.state === State.Playing;
  }

  /**
   * Добавление трека в очередь
   */
  async addTrack(track: Track): Promise<void> {
    await TrackPlayer.add(track);
    this.currentState.currentTrack = track;
  }

  /**
   * Воспроизведение
   */
  async play(): Promise<void> {
    await TrackPlayer.play();
    this.currentState.isPlaying = true;
  }

  /**
   * Пауза
   */
  async pause(): Promise<void> {
    await TrackPlayer.pause();
    this.currentState.isPlaying = false;
  }

  /**
   * Остановка
   */
  async stop(): Promise<void> {
    await TrackPlayer.stop();
    this.currentState.isPlaying = false;
  }

  /**
   * Установка скорости воспроизведения
   */
  async setSpeed(speed: number): Promise<void> {
    // Ограничиваем скорость от 0.5 до 2.0
    const clampedSpeed = Math.max(0.5, Math.min(2.0, speed));
    await TrackPlayer.setRate(clampedSpeed);
    this.currentState.currentSpeed = clampedSpeed;
  }

  /**
   * Установка громкости
   */
  async setVolume(volume: number): Promise<void> {
    // Ограничиваем громкость от 0.0 до 1.0
    const clampedVolume = Math.max(0.0, Math.min(1.0, volume));
    await TrackPlayer.setVolume(clampedVolume);
    this.currentState.currentVolume = clampedVolume;
  }

  /**
   * Плавное изменение скорости
   */
  async setSpeedSmooth(targetSpeed: number, duration: number = 1000): Promise<void> {
    const startSpeed = this.currentState.currentSpeed;
    const difference = targetSpeed - startSpeed;
    const steps = 20;
    const stepDuration = duration / steps;
    const stepSize = difference / steps;

    for (let i = 0; i <= steps; i++) {
      const newSpeed = startSpeed + stepSize * i;
      await this.setSpeed(newSpeed);
      await new Promise(resolve => setTimeout(resolve, stepDuration));
    }
  }

  /**
   * Плавное изменение громкости
   */
  async setVolumeSmooth(targetVolume: number, duration: number = 1000): Promise<void> {
    const startVolume = this.currentState.currentVolume;
    const difference = targetVolume - startVolume;
    const steps = 20;
    const stepDuration = duration / steps;
    const stepSize = difference / steps;

    for (let i = 0; i <= steps; i++) {
      const newVolume = startVolume + stepSize * i;
      await this.setVolume(newVolume);
      await new Promise(resolve => setTimeout(resolve, stepDuration));
    }
  }

  /**
   * Получение текущего состояния
   */
  getState(): AudioState {
    return { ...this.currentState };
  }

  /**
   * Получение текущей позиции
   */
  async getPosition(): Promise<number> {
    return await TrackPlayer.getPosition();
  }

  /**
   * Получение длительности трека
   */
  async getDuration(): Promise<number> {
    return await TrackPlayer.getDuration();
  }

  /**
   * Переход к позиции
   */
  async seekTo(position: number): Promise<void> {
    await TrackPlayer.seekTo(position);
  }

  /**
   * Очистка очереди
   */
  async reset(): Promise<void> {
    await TrackPlayer.reset();
    this.currentState = {
      isPlaying: false,
      currentSpeed: 1.0,
      currentVolume: 0.5,
      currentTrack: null,
    };
  }
}

export default new AudioService();

