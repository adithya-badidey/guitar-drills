import { mount } from 'svelte';
import App from './shell/App.svelte';
import './shell/theme.css';

const target = document.getElementById('app');
if (!target) throw new Error('Missing #app element');
mount(App, { target });
