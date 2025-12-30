import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import HeartRateMonitor from '../components/HeartRateMonitor';
import AudioPlayer from '../components/AudioPlayer';
import AdaptationService from '../services/AdaptationService';
import { HeartRateData, Track } from '../types';

// Пример трека для тестирования
const SAMPLE_TRACK: Track = {
  id: '1',
  url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Замените на реальный URL
  title: 'Sample Track',
  artist: 'Sample Artist',
};

const MainScreen: React.FC = () => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(SAMPLE_TRACK);
  const [heartRate, setHeartRate] = useState<HeartRateData | null>(null);
  const [adaptationEnabled, setAdaptationEnabled] = useState(true);

  useEffect(() => {
    // Включить адаптацию по умолчанию
    AdaptationService.setAdaptationEnabled(true);
    setAdaptationEnabled(true);
  }, []);

  const handleHeartRateUpdate = async (data: HeartRateData) => {
    setHeartRate(data);
    if (adaptationEnabled) {
      await AdaptationService.adaptToHeartRate(data);
    }
  };

  const getStatusText = () => {
    if (!heartRate) {
      return 'Ожидание данных пульса...';
    }

    const { value, status } = heartRate;
    const params = AdaptationService.getRecommendedParams(value);

    return `Пульс: ${value} bpm | Скорость: ${params.speed}x | Громкость: ${Math.round(params.volume * 100)}%`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Neurabel
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Адаптивное воспроизведение музыки
        </Text>
      </View>

      <HeartRateMonitor onHeartRateUpdate={handleHeartRateUpdate} />

      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>{getStatusText()}</Text>
      </View>

      <AudioPlayer track={currentTrack} />

      <View style={styles.adaptationInfo}>
        <Text style={styles.infoTitle}>Адаптация</Text>
        <Text style={styles.infoText}>
          {adaptationEnabled
            ? 'Адаптация активна. Параметры музыки изменяются автоматически на основе пульса.'
            : 'Адаптация отключена. Параметры можно изменять вручную.'}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#666',
  },
  statusContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 2,
  },
  statusText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#333',
  },
  adaptationInfo: {
    margin: 16,
    padding: 16,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default MainScreen;

