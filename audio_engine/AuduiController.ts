// Integration with workout engine
class WorkoutAudioController {
    private audioEngine: AudioEngine;
    private loopSelector: LoopSelector;
    private lastTransitionTime: number = 0;
    
    onHeartRateUpdate(heartRate: number, phase: WorkoutPhase) {
      const currentTime = Date.now();
      
      // Защита от слишком частых переходов
      if (currentTime - this.lastTransitionTime < 10000) {
        return;
      }
      
      // Подбор оптимальной петли для текущей фазы
      const optimalLoop = this.loopSelector.selectOptimalLoop(phase, heartRate);
      
      // Плавный переход
      this.audioEngine.transitionToLoop(optimalLoop, {
        transition: 'beatmatch',
        duration: 2000
      });
      
      // Добавление слоев для фазы пика
      if (phase === 'peak') {
        this.addPeakLayers(heartRate);
      }
      
      this.lastTransitionTime = currentTime;
    }
    
    private addPeakLayers(heartRate: number) {
      // Динамическое добавление слоев на основе интенсивности
      const intensity = this.calculateIntensity(heartRate);
      
      if (intensity > 0.8) {
        this.audioEngine.addLayer('heavy_drums', 0.7);
      }
      
      if (intensity > 0.9) {
        this.audioEngine.addLayer('drone_bass', 0.5);
      }
    }
  }