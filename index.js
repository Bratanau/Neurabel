import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import TrackPlayer from 'react-native-track-player';

// Регистрация сервиса для react-native-track-player
AppRegistry.registerComponent(appName, () => App);

// Регистрация trackPlayerService
TrackPlayer.registerPlaybackService(() => require('./src/services/trackPlayerService'));

