export interface HeartRateData {
  value: number;
  timestamp: Date;
  status: 'normal' | 'high' | 'low';
}

export interface AudioState {
  isPlaying: boolean;
  currentSpeed: number; // 0.5 - 2.0
  currentVolume: number; // 0.0 - 1.0
  currentTrack: Track | null;
}

export interface Track {
  id: string;
  url: string;
  title: string;
  artist: string;
  artwork?: string;
}

export interface AdaptationRules {
  lowPulse: { min: number; max: number; speed: number; volume: number };
  mediumPulse: { min: number; max: number; speed: number; volume: number };
  highPulse: { min: number; speed: number; volume: number };
}

export interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number | null;
}

