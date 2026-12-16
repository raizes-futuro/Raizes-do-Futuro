import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '../components/ui/estilos.css';
import { Vitrine } from './Vitrine';

const raiz = document.getElementById('vitrine');
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <Vitrine />
    </StrictMode>,
  );
}
