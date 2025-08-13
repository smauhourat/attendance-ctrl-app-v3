import { createRoot } from 'react-dom/client';
import './styles/App.css';
import App from './App';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';

// ReactDOM.render(
//   <React.StrictMode>
//     <App />
//   </React.StrictMode>,
//   document.getElementById('root')
// );

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App tab="home" />);

// Registra el Service Worker para la funcionalidad PWA
// OJO, descomentar si se quiere activar PWA
//serviceWorkerRegistration.register();}
serviceWorkerRegistration.unregister()