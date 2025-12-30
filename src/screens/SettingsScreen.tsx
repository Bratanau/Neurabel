import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  Card,
  Text,
  Switch,
  TextInput,
  Button,
  Divider,
} from 'react-native-paper';
import AdaptationService from '../services/AdaptationService';
import { AdaptationRules } from '../types';

const SettingsScreen: React.FC = () => {
  const [adaptationEnabled, setAdaptationEnabled] = useState(true);
  const [transitionDuration, setTransitionDuration] = useState(1000);
  const [rules, setRules] = useState<AdaptationRules>({
    lowPulse: { min: 60, max: 100, speed: 1.0, volume: 0.5 },
    mediumPulse: { min: 100, max: 140, speed: 1.2, volume: 0.7 },
    highPulse: { min: 140, speed: 1.5, volume: 1.0 },
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const currentRules = AdaptationService.getRules();
    setRules(currentRules);
    setAdaptationEnabled(AdaptationService.isAdaptationEnabled());
  };

  const handleAdaptationToggle = (value: boolean) => {
    setAdaptationEnabled(value);
    AdaptationService.setAdaptationEnabled(value);
  };

  const handleSaveRules = () => {
    AdaptationService.setRules(rules);
  };

  const handleTransitionDurationChange = (value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue > 0) {
      setTransitionDuration(numValue);
      AdaptationService.setTransitionDuration(numValue);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="Настройки адаптации" />
        <Card.Content>
          <View style={styles.switchContainer}>
            <Text>Включить адаптацию</Text>
            <Switch
              value={adaptationEnabled}
              onValueChange={handleAdaptationToggle}
            />
          </View>

          <Divider style={styles.divider} />

          <Text style={styles.label}>Длительность перехода (мс)</Text>
          <TextInput
            mode="outlined"
            value={transitionDuration.toString()}
            onChangeText={handleTransitionDurationChange}
            keyboardType="numeric"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="Правила адаптации" />
        <Card.Content>
          <Text style={styles.sectionTitle}>Низкий пульс (60-100 bpm)</Text>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Скорость:</Text>
            <TextInput
              mode="outlined"
              value={rules.lowPulse.speed.toString()}
              onChangeText={(text) =>
                setRules({
                  ...rules,
                  lowPulse: { ...rules.lowPulse, speed: parseFloat(text) || 1.0 },
                })
              }
              keyboardType="decimal-pad"
              style={styles.ruleInput}
            />
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Громкость:</Text>
            <TextInput
              mode="outlined"
              value={rules.lowPulse.volume.toString()}
              onChangeText={(text) =>
                setRules({
                  ...rules,
                  lowPulse: { ...rules.lowPulse, volume: parseFloat(text) || 0.5 },
                })
              }
              keyboardType="decimal-pad"
              style={styles.ruleInput}
            />
          </View>

          <Divider style={styles.divider} />

          <Text style={styles.sectionTitle}>Средний пульс (100-140 bpm)</Text>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Скорость:</Text>
            <TextInput
              mode="outlined"
              value={rules.mediumPulse.speed.toString()}
              onChangeText={(text) =>
                setRules({
                  ...rules,
                  mediumPulse: { ...rules.mediumPulse, speed: parseFloat(text) || 1.2 },
                })
              }
              keyboardType="decimal-pad"
              style={styles.ruleInput}
            />
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Громкость:</Text>
            <TextInput
              mode="outlined"
              value={rules.mediumPulse.volume.toString()}
              onChangeText={(text) =>
                setRules({
                  ...rules,
                  mediumPulse: { ...rules.mediumPulse, volume: parseFloat(text) || 0.7 },
                })
              }
              keyboardType="decimal-pad"
              style={styles.ruleInput}
            />
          </View>

          <Divider style={styles.divider} />

          <Text style={styles.sectionTitle}>Высокий пульс (140+ bpm)</Text>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Скорость:</Text>
            <TextInput
              mode="outlined"
              value={rules.highPulse.speed.toString()}
              onChangeText={(text) =>
                setRules({
                  ...rules,
                  highPulse: { ...rules.highPulse, speed: parseFloat(text) || 1.5 },
                })
              }
              keyboardType="decimal-pad"
              style={styles.ruleInput}
            />
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Громкость:</Text>
            <TextInput
              mode="outlined"
              value={rules.highPulse.volume.toString()}
              onChangeText={(text) =>
                setRules({
                  ...rules,
                  highPulse: { ...rules.highPulse, volume: parseFloat(text) || 1.0 },
                })
              }
              keyboardType="decimal-pad"
              style={styles.ruleInput}
            />
          </View>

          <Button
            mode="contained"
            onPress={handleSaveRules}
            style={styles.saveButton}
          >
            Сохранить настройки
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  divider: {
    marginVertical: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 8,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ruleLabel: {
    flex: 1,
    fontSize: 14,
  },
  ruleInput: {
    flex: 1,
    marginLeft: 8,
  },
  saveButton: {
    marginTop: 16,
  },
});

export default SettingsScreen;

