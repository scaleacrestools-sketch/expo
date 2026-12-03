"use client";
import * as React from "react";
import { Modal } from "@/components/ui/Modal";

export function VideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const [missing, setMissing] = React.useState(false);
  React.useEffect(() => {
    if (!open) { ref.current?.pause(); return; }
    setMissing(false);
  }, [open]);
  return (
    <Modal open={open} onClose={onClose} title="Product Walkthrough" size="lg" dark>
      <div className="aspect-video w-full bg-black">
        {missing ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white/70">
            <p className="t-h4 text-white">Walkthrough video not bundled</p>
            <p className="t-small mt-2">Place product-walkthrough.mp4 in /assets/videos to enable playback.</p>
          </div>
        ) : (
          <video
            ref={ref}
            controls
            preload="none"
            playsInline
            poster="/assets/videos/product-walkthrough-poster.jpg"
            className="h-full w-full"
            onError={() => setMissing(true)}
            data-testid="walkthrough-video"
          >
            <source src="/assets/videos/product-walkthrough.webm" type="video/webm" />
            <source src="/assets/videos/product-walkthrough.mp4" type="video/mp4" />
          </video>
        )}
      </div>
    </Modal>
  );
}
