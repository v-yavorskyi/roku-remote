import { registerRootComponent } from 'expo';

// Side-effect import: installs the global JS error handler before App evaluates,
// so startup errors are surfaced (logged + shown) instead of silently aborting.
import './src/errorReporting';
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
