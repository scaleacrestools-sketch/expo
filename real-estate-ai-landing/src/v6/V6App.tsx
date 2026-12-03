import './v6.css';
import { AppProvider, useApp } from '../components/ui/AppContext';
import { Modal } from '../components/ui/Modal';
import { DemoForm } from '../components/forms/DemoForm';
import { VideoModal } from '../components/ui/VideoModal';
import { Hero01 } from './Hero01';
import { Hero02 } from './Hero02';
import { Hero03 } from './Hero03';
import { Hero04 } from './Hero04';
import { Hero05 } from './Hero05';
import { Site } from './Site';
import { Review } from './Review';

function DemoModal() {
  const { demoOpen, closeDemo } = useApp();
  return <Modal open={demoOpen} onClose={closeDemo} title="Book a demo" testId="demo-modal"><DemoForm /></Modal>;
}

const BG: Record<string, string> = { '/v6/concept-01': '#f5f2ec', '/v6/concept-02': '#07060d', '/v6/concept-03': '#f5f2ec', '/v6/concept-04': '#f5f2ec', '/v6/concept-05': '#f5f2ec' };

/** V6: five hero prototypes, a review page and an improved full page, all on /v6 routes. The site at "/" is untouched. */
export default function V6App({ path }: { path: string }) {
  const id = path.replace(/\/+$/, '').toLowerCase();
  const view = id === '/v6/site' ? <Site /> : id === '/v6/concept-05' ? <Hero05 /> : id === '/v6/concept-04' ? <Hero04 /> : id === '/v6/concept-03' ? <Hero03 /> : id === '/v6/concept-02' ? <Hero02 /> : id === '/v6/concept-01' ? <Hero01 /> : <Review />;
  return (
    <AppProvider>
      <main id="main" className="min-h-screen" style={{ background: BG[id] ?? '#f5f2ec' }}>{view}</main>
      <DemoModal />
      <VideoModal />
    </AppProvider>
  );
}
