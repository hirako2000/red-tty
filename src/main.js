import '@fontsource/share-tech-mono';
import '@fontsource/vt323';
import '@fontsource/orbitron';
import '@fontsource/space-mono';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/inter';
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { initGlobalErrorLogging } from '@/services/logger.js';
import './assets/main.css';

const app = createApp(App);

initGlobalErrorLogging(app);

app.use(router);

app.mount('#root');
