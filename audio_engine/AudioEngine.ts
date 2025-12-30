// AudioEngine.ts - Основной аудиодвижок
class AudioEngine {
    private audioContext: AudioContext;
    private activeSources: Map<string, AudioBufferSourceNode> = new Map();
    private gainNodes: Map<string, GainNode> = new Map();
    private currentPhase: WorkoutPhase = 'rest';
    
    async initialize() {
      this.audioContext = new AudioContext();
      
      // Предзагрузка библиотеки петель
      await this.preloadLoops();
    }
    
    async transitionToPhase(phase: WorkoutPhase, transitionType: 'crossfade' | 'beatmatch' = 'crossfade') {
      const targetLoop = this.selectLoopForPhase(phase);
      
      switch (transitionType) {
        case 'crossfade':
          await this.crossfadeTransition(targetLoop);
          break;
        case 'beatmatch':
          await this.beatmatchTransition(targetLoop);
          break;
      }
      
      this.currentPhase = phase;
    }
    
    private async crossfadeTransition(targetLoop: AudioLoop) {
      const fadeDuration = 3000; // 3 секунды
      
      // 1. Создаем новый источник с нулевой громкостью
      const newSource = await this.createLoopSource(targetLoop);
      const newGain = this.audioContext.createGain();
      newGain.gain.value = 0;
      
      // 2. Плавно уменьшаем громкость текущих источников
      for (const [id, gainNode] of this.gainNodes.entries()) {
        gainNode.gain.linearRampToValueAtTime(
          0, 
          this.audioContext.currentTime + fadeDuration / 1000
        );
      }
      
      // 3. Плавно увеличиваем громкость нового источника
      newGain.gain.linearRampToValueAtTime(
        1,
        this.audioContext.currentTime + fadeDuration / 1000
      );
      
      // 4. Через fadeDuration останавливаем старые источники
      setTimeout(() => {
        this.stopAllSources();
      }, fadeDuration);
    }
    
    private async beatmatchTransition(targetLoop: AudioLoop) {
      // Определяем позицию в текущем такте
      const currentPosition = this.getCurrentBeatPosition();
      const transitionPoint = this.calculateNextBeatPosition(currentPosition);
      
      // Планируем переход на следующий бит
      const currentTime = this.audioContext.currentTime;
      const transitionTime = currentTime + transitionPoint;
      
      // Настраиваем плавное изменение громкости к моменту перехода
      for (const gainNode of this.gainNodes.values()) {
        gainNode.gain.exponentialRampToValueAtTime(0.001, transitionTime);
      }
      
      // Запускаем новый источник точно в transitionTime
      const newSource = await this.createLoopSource(targetLoop);
      const newGain = this.audioContext.createGain();
      newGain.gain.setValueAtTime(0.001, transitionTime);
      newGain.gain.exponentialRampToValueAtTime(1, transitionTime + 0.5);
      
      newSource.start(transitionTime);
    }
    
    addLayer(layerType: 'drums' | 'bass' | 'melody') {
      const layerLoop = this.getLayerLoop(layerType);
      const layerSource = this.createLoopSource(layerLoop);
      const layerGain = this.audioContext.createGain();
      
      // Настраиваем микширование (например, ударные громче в фазе пика)
      if (this.currentPhase === 'peak') {
        layerGain.gain.value = 0.8;
      } else {
        layerGain.gain.value = 0.4;
      }
    }
  }