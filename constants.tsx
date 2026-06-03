
import { Preset, Niche } from './types';

export const CONTENT_NICHES: Niche[] = [
  { id: 'coding', label: 'Software/Coding', icons: ['React', 'Python', 'JS'], keywords: 'tech circuitry, code snippets, glowing terminal' },
  { id: 'finance', label: 'Finance/Stocks', icons: ['Stock Chart', 'Dollar', 'Bitcoin'], keywords: 'clean charts, luxury gradients, gold accents' },
  { id: 'gaming', label: 'Gaming/Esports', icons: ['Controller', 'Fire', 'Discord'], keywords: 'neon explosions, high energy, particle effects' },
  { id: 'lifestyle', label: 'Lifestyle/Vlog', icons: ['Heart', 'Camera', 'Star'], keywords: 'soft bokeh, warm lighting, aesthetic overlays' },
  { id: 'fitness', label: 'Fitness/Health', icons: ['Dumbbell', 'Bolt', 'Apple'], keywords: 'dynamic motion, high contrast, grit and sweat' }
];

export const THUMBNAIL_PRESETS: Preset[] = [
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean, modern and high-end look',
    icon: '✨',
    prompt: "Create a minimalist, high-end 16:9 thumbnail. Keep the primary person. Background should be a clean gradient or architectural space. Use bold, thin typography for elegance."
  },
  {
    id: 'viral-click',
    name: 'Viral Click',
    description: 'Bright colors and exaggerated elements',
    icon: '🔥',
    prompt: "Generate a high-clickthrough viral thumbnail. Boost color saturation. Add exaggerated lighting and bold yellow strokes around the person. Clear, massive text."
  }
];
