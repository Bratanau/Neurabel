// LoopSelector.ts - Интеллектуальный подбор петель
class LoopSelector {
    private userPreferences: UserPreferences;
    private workoutHistory: WorkoutHistory[];
    
    selectOptimalLoop(phase: WorkoutPhase, heartRate: number): AudioLoop {
      const availableLoops = this.getLoopsForPhase(phase);
      
      // 1. Фильтрация по BPM (темпу)
      const targetBPM = this.calculateTargetBPM(phase, heartRate);
      const filteredByBPM = availableLoops.filter(loop => 
        Math.abs(loop.bpm - targetBPM) <= 5
      );
      
      // 2. Подбор по тональности (гармоничные переходы)
      const currentKey = this.getCurrentKey();
      const filteredByKey = filteredByBPM.filter(loop =>
        this.areKeysCompatible(currentKey, loop.key)
      );
      
      // 3. Учет пользовательских предпочтений
      const scoredLoops = filteredByKey.map(loop => ({
        loop,
        score: this.calculateLoopScore(loop, phase)
      }));
      
      // 4. Выбор петли с максимальным счетом
      return scoredLoops.sort((a, b) => b.score - a.score)[0].loop;
    }
    
    private calculateLoopScore(loop: AudioLoop, phase: WorkoutPhase): number {
      let score = 0;
      
      // Учет истории использования (чтобы не повторяться)
      const lastUsed = this.getLastUsedTime(loop.id);
      if (lastUsed < Date.now() - 3600000) { // Не использовалась час
        score += 10;
      }
      
      // Учет пользовательских лайков
      if (this.userPreferences.favoriteLoops.includes(loop.id)) {
        score += 5;
      }
      
      // Энергетическое соответствие фазе
      const energyMatch = 1 - Math.abs(loop.energy - this.getTargetEnergy(phase));
      score += energyMatch * 10;
      
      return score;
    }
  }