// ReactNativeAudioService.ts
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

class ReactNativeAudioService {
  private soundObjects: Map<string, Audio.Sound> = new Map();
  private currentLoops: Set<string> = new Set();
  
  async setup() {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
    });
    
    // Загрузка петель
    await this.loadLoops();
  }
  
  async playLoop(loopId: string, volume: number = 1.0) {
    const sound = this.soundObjects.get(loopId);
    
    if (sound) {
      await sound.setVolumeAsync(volume);
      await sound.setIsLoopingAsync(true);
      await sound.playAsync();
      this.currentLoops.add(loopId);
    }
  }
  
  async crossfade(fromLoop: string, toLoop: string, duration: number = 3000) {
    const steps = 20;
    const stepDuration = duration / steps;
    
    // Постепенно уменьшаем громкость старой петли
    for (let i = steps; i >= 0; i--) {
      await new Promise(resolve => setTimeout(resolve, stepDuration));
      const volume = i / steps;
      await this.setVolume(fromLoop, volume);
    }
    
    // Постепенно увеличиваем громкость новой петли
    await this.playLoop(toLoop, 0);
    for (let i = 0; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, stepDuration));
      const volume = i / steps;
      await this.setVolume(toLoop, volume);
    }
    
    // Останавливаем старую петлю
    await this.stopLoop(fromLoop);
    this.currentLoops.delete(fromLoop);
  }
  
  async addLayer(layerId: string, baseVolume: number = 0.3) {
    // Добавляем слой с начальной громкостью
    await this.playLoop(layerId, baseVolume);
    
    // Плавно увеличиваем громкость до целевой
    const targetVolume = this.getTargetVolumeForCurrentPhase();
    await this.fadeVolume(layerId, baseVolume, targetVolume, 2000);
  }
  
  private async fadeVolume(loopId: string, from: number, to: number, duration: number) {
    const steps = 10;
    const stepDuration = duration / steps;
    const stepValue = (to - from) / steps;
    
    for (let i = 0; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, stepDuration));
      const volume = from + (stepValue * i);
      await this.setVolume(loopId, volume);
    }
  }
}