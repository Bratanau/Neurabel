import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Button, Slider, IconButton } from 'react-native-paper';
import AudioService from '../services/AudioService';
import { AudioState, Track } from '../types';

interface AudioPlayerProps {
  track?: Track | null;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ track }) => {
  const [audioState, setAudioState] = useState<AudioState>({
    isPlaying: false,
    currentSpeed: 1.0,
    currentVolume: 0.5,
    currentTrack: null,
  });
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // Инициализация с задержкой
    const timer = setTimeout(() => {
      initializeAudio();
      updateState();
    }, 100);
    
    const interval = setInterval(updateState, 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (track) {
      loadTrack(track);
    }
  }, [track]);

  const initializeAudio = async () => {
    try {
      await AudioService.initialize();
    } catch (error) {
      console.error('Ошибка инициализации аудио:', error);
      // Не показываем ошибку пользователю, просто логируем
    }
  };

  const updateState = async () => {
    const state = AudioService.getState();
    setAudioState(state);
    
    try {
      const pos = await AudioService.getPosition();
      const dur = await AudioService.getDuration();
      setPosition(pos);
      setDuration(dur);
    } catch (error) {
      // Игнорируем ошибки, если трек не загружен
    }
  };

  const loadTrack = async (newTrack: Track) => {
    try {
      await AudioService.reset();
      await AudioService.addTrack(newTrack);
      setAudioState(prev => ({ ...prev, currentTrack: newTrack }));
    } catch (error) {
      console.error('Ошибка загрузки трека:', error);
    }
  };

  const handlePlayPause = async () => {
    try {
      if (audioState.isPlaying) {
        await AudioService.pause();
      } else {
        await AudioService.play();
      }
      updateState();
    } catch (error) {
      console.error('Ошибка воспроизведения:', error);
    }
  };

  const handleStop = async () => {
    try {
      await AudioService.stop();
      updateState();
    } catch (error) {
      console.error('Ошибка остановки:', error);
    }
  };

  const handleSpeedChange = async (speed: number) => {
    try {
      await AudioService.setSpeed(speed);
      updateState();
    } catch (error) {
      console.error('Ошибка изменения скорости:', error);
    }
  };

  const handleVolumeChange = async (volume: number) => {
    try {
      await AudioService.setVolume(volume);
      updateState();
    } catch (error) {
      console.error('Ошибка изменения громкости:', error);
    }
  };

  const handleSeek = async (value: number) => {
    try {
      await AudioService.seekTo(value);
      setPosition(value);
    } catch (error) {
      console.error('Ошибка перемотки:', error);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card style={styles.card}>
      <Card.Title title="Музыкальный плеер" />
      <Card.Content>
        {audioState.currentTrack ? (
          <>
            <Text style={styles.trackTitle}>{audioState.currentTrack.title}</Text>
            <Text style={styles.trackArtist}>{audioState.currentTrack.artist}</Text>

            <View style={styles.progressContainer}>
              <Slider
                value={position}
                minimumValue={0}
                maximumValue={duration || 1}
                onSlidingComplete={handleSeek}
                style={styles.slider}
              />
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>{formatTime(position)}</Text>
                <Text style={styles.timeText}>{formatTime(duration)}</Text>
              </View>
            </View>

            <View style={styles.controlsContainer}>
              <IconButton
                icon="stop"
                size={32}
                onPress={handleStop}
              />
              <IconButton
                icon={audioState.isPlaying ? 'pause' : 'play'}
                size={48}
                onPress={handlePlayPause}
              />
              <View style={styles.placeholder} />
            </View>

            <View style={styles.settingsContainer}>
              <Text style={styles.settingLabel}>
                Скорость: {audioState.currentSpeed.toFixed(1)}x
              </Text>
              <Slider
                value={audioState.currentSpeed}
                minimumValue={0.5}
                maximumValue={2.0}
                step={0.1}
                onSlidingComplete={handleSpeedChange}
                style={styles.slider}
              />

              <Text style={styles.settingLabel}>
                Громкость: {Math.round(audioState.currentVolume * 100)}%
              </Text>
              <Slider
                value={audioState.currentVolume}
                minimumValue={0}
                maximumValue={1}
                step={0.01}
                onSlidingComplete={handleVolumeChange}
                style={styles.slider}
              />
            </View>
          </>
        ) : (
          <Text style={styles.noTrackText}>Трек не выбран</Text>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  trackTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  trackArtist: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  progressContainer: {
    marginVertical: 16,
  },
  slider: {
    width: '100%',
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  placeholder: {
    width: 32,
  },
  settingsContainer: {
    marginTop: 16,
  },
  settingLabel: {
    fontSize: 14,
    marginBottom: 8,
    marginTop: 8,
  },
  noTrackText: {
    textAlign: 'center',
    color: '#666',
    padding: 32,
  },
});

export default AudioPlayer;

