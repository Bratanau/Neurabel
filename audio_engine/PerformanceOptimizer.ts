// PerformanceOptimizer.ts
class AudioPerformanceOptimizer {
    private activeLoopsLimit: number = 4;
    private memoryCache: Map<string, AudioBuffer> = new Map();
    
    async preloadCriticalLoops() {
      // Предзагрузка наиболее часто используемых петель
      const criticalLoops = ['rest_01', 'work_01', 'peak_01'];
      
      for (const loopId of criticalLoops) {
        if (!this.memoryCache.has(loopId)) {
          const buffer = await this.loadAudioBuffer(loopId);
          this.memoryCache.set(loopId, buffer);
        }
      }
    }
    
    manageActiveSources() {
      // Ограничение одновременно воспроизводимых источников
      if (this.audioEngine.activeSources.size > this.activeLoopsLimit) {
        // Находим самый тихий источник и останавливаем его
        const quietestSource = this.findQuietestSource();
        this.audioEngine.stopSource(quietestSource.id);
      }
    }
    
    private findQuietestSource(): AudioSource {
      let minVolume = Infinity;
      let quietestSource: AudioSource | null = null;
      
      for (const [id, gainNode] of this.audioEngine.gainNodes) {
        if (gainNode.gain.value < minVolume) {
          minVolume = gainNode.gain.value;
          quietestSource = { id, volume: minVolume };
        }
      }
      
      return quietestSource!;
    }
  }