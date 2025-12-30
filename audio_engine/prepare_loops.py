# prepare_loops.py - Скрипт для подготовки аудио петель
import librosa
import soundfile as sf
import numpy as np

class LoopPreparer:
    def prepare_loop(self, input_file, output_file, target_bpm=120):
        # 1. Загрузка аудио
        y, sr = librosa.load(input_file)
        
        # 2. Определение темпа
        tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
        
        # 3. Выравнивание по BPM
        if abs(tempo - target_bpm) > 5:
            y = librosa.effects.time_stretch(y, rate=tempo/target_bpm)
        
        # 4. Обрезка до целого числа тактов
        samples_per_beat = int(sr * 60 / target_bpm)
        beats_per_loop = 16  # 4 такта по 4 доли
        loop_length = samples_per_beat * beats_per_loop
        
        # Находим сильную долю для начала петли
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        strong_beat = np.argmax(onset_env)
        
        # Обрезаем до loop_length, начиная с сильной доли
        start_sample = max(0, strong_beat - (strong_beat % samples_per_beat))
        loop_audio = y[start_sample:start_sample + loop_length]
        
        # 5. Применение fade-in/fade-out для бесшовности
        fade_samples = int(0.01 * sr)  # 10ms
        fade_in = np.linspace(0, 1, fade_samples)
        fade_out = np.linspace(1, 0, fade_samples)
        
        loop_audio[:fade_samples] *= fade_in
        loop_audio[-fade_samples:] *= fade_out
        
        # 6. Сохранение
        sf.write(output_file, loop_audio, sr)
        
        # 7. Определение тональности для метаданных
        key = self.detect_key(loop_audio, sr)
        
        return {
            'file': output_file,
            'bpm': target_bpm,
            'key': key,
            'duration': len(loop_audio) / sr
        }