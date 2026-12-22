import { createRoot } from 'react-dom/client';
import EngineLab from './app/engine-lab';
import './app/globals.css';
import './standalone.css';
import './app/showroom.css';
import './app/realism.css';
createRoot(document.getElementById('root')!).render(<EngineLab />);
