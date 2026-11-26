import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { vReveal } from './composables/useScrollReveal';

import './styles/tokens.css';
import './styles/reset.css';
import './styles/typography.css';
import './styles/global.css';
import './styles/animations.css';
import './styles/dh-frame.css';
import './styles/dh-motifs.css';
import './styles/responsive.css';

const app = createApp(App);
app.directive('reveal', vReveal);
app.use(router);
app.mount('#app');
