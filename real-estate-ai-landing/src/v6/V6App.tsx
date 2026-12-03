import './v6.css';
import { AppProvider, useApp } from '../components/ui/AppContext';
import { Modal } from '../components/ui/Modal';
import { DemoForm } from '../components/forms/DemoForm';
import { VideoModal } from '../components/ui/VideoModal';
import { Hero01 } from './Hero01';
import { Hero02 } from './Hero02';

function DemoModal() {
  const { demoOpen, closeDemo } = useApp();
  return <Modal open={demoOpen} onClose={closeDemo} title="Book a demo" testId="demo-modal"><DemoForm /></Modal>;
}

/** V6: five hero prototypes, a review page and an improved full page, all on /v6 routes. The site at "/" is untouched. */
export default function V6App({ path }: { path: string }) {
  const id = path.replace(/\/+$/, '').toLowerCase();
  const view = id === '/v6/concept-02' ? <Hero02 /> : <Hero01 />;
  return (
    <AppProvider>
      <main id="main">{view}</main>
      <DemoModal />
      <VideoModal />
    </AppProvider>
  );
}
