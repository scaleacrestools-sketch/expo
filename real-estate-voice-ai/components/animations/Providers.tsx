"use client";
import * as React from "react";
import { MotionConfig } from "motion/react";
import { DemoModal } from "@/components/forms/DemoModal";
import { VideoModal } from "@/components/product/VideoModal";
import { SampleCallModal } from "@/components/voice/SampleCallModal";

type Ctx = {
  openDemo: () => void;
  openVideo: () => void;
  openSampleCall: () => void;
};
const ModalCtx = React.createContext<Ctx>({ openDemo: () => {}, openVideo: () => {}, openSampleCall: () => {} });
export const useModals = () => React.useContext(ModalCtx);

export function Providers({ children }: { children: React.ReactNode }) {
  const [demo, setDemo] = React.useState(false);
  const [video, setVideo] = React.useState(false);
  const [call, setCall] = React.useState(false);
  const ctx = React.useMemo<Ctx>(() => ({ openDemo: () => setDemo(true), openVideo: () => setVideo(true), openSampleCall: () => setCall(true) }), []);
  React.useEffect(() => {
    // Allow #demo links (e.g. from footer) to open the form.
    const onHash = () => { if (location.hash === "#demo") { setDemo(true); history.replaceState(null, "", location.pathname); } };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <ModalCtx.Provider value={ctx}>
        {children}
        <DemoModal open={demo} onClose={() => setDemo(false)} />
        <VideoModal open={video} onClose={() => setVideo(false)} />
        <SampleCallModal open={call} onClose={() => setCall(false)} />
      </ModalCtx.Provider>
    </MotionConfig>
  );
}
