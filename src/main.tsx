import { createRoot } from 'react-dom/client';
import './fonts/fonts.css';
import './styles/site.css';
import App from './App';

const fonts = Promise.allSettled([
  document.fonts.load('400 16px "DM Sans"'),
  document.fonts.load('400 16px "DM Mono"'),
  document.fonts.load('700 16px "DM Sans"'),
  document.fonts.load('400 16px "Space Grotesk"'),
  document.fonts.load('700 16px "Space Grotesk"'),
]);
void Promise.race([fonts, new Promise(resolve => setTimeout(resolve, 700))]).then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});
