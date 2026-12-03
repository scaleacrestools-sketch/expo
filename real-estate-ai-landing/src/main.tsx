import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import App from './App';

// ?reduced-motion=1 forces the reduced-motion experience (used for testing and media capture).
if (new URLSearchParams(window.location.search).has('reduced-motion')) document.documentElement.classList.add('reduce-motion');

const params = new URLSearchParams(window.location.search);
const renderMode = params.get('render');
const root = createRoot(document.getElementById('root')!);
const path = window.location.pathname;
if (/^\/v6(\/|$)/i.test(path)) {
  // V6 design options (/v6, /v6/concept-01 … /v6/concept-05, /v6/site). Code-split; the homepage does not load them.
  const V6App = lazy(() => import('./v6/V6App'));
  document.title = 'Design options — V6';
  root.render(<Suspense fallback={null}><V6App path={path} /></Suspense>);
} else if (/^\/concept(s|-[abc])\/?$/i.test(path)) {
  // V5 hero concept prototypes (/concepts, /concept-a, /concept-b, /concept-c). Code-split; the homepage does not load them.
  const ConceptApp = lazy(() => import('./concepts/ConceptApp'));
  document.title = 'Hero options';
  root.render(<Suspense fallback={null}><ConceptApp path={path} /></Suspense>);
} else if (renderMode) {
  // Media render surface (used only by scripts/render-video). Code-split so it never loads for visitors.
  const RenderApp = lazy(() => import('./render/RenderApp'));
  root.render(<Suspense fallback={null}><RenderApp mode={renderMode} /></Suspense>);
} else {
  root.render(<StrictMode><App /></StrictMode>);
}
