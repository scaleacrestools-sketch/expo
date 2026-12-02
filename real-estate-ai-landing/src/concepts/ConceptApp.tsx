import './concepts.css';
import { AppProvider, useApp } from '../components/ui/AppContext';
import { Modal } from '../components/ui/Modal';
import { DemoForm } from '../components/forms/DemoForm';
import { VideoModal } from '../components/ui/VideoModal';
import { HeroA } from './HeroA';
import { HeroB } from './HeroB';
import { HeroC } from './HeroC';
import { ConceptIndex } from './ConceptIndex';

function DemoModal() {
  const { demoOpen, closeDemo } = useApp();
  return <Modal open={demoOpen} onClose={closeDemo} title="Book a demo" testId="demo-modal"><DemoForm /></Modal>;
}

/** V5 Phase 1: three hero prototypes on their own routes. The existing site at "/" is untouched. */
export default function ConceptApp({ path }: { path: string }) {
  const id = path.replace(/\/+$/, '').toLowerCase();
  const view = id === '/concept-a' ? <HeroA /> : id === '/concept-b' ? <HeroB /> : id === '/concept-c' ? <HeroC /> : <ConceptIndex />;
  return (
    <AppProvider>
      <main id="main">{view}</main>
      <DemoModal />
      <VideoModal />
    </AppProvider>
  );
}
