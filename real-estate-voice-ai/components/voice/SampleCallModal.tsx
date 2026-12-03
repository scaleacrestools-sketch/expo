"use client";
import { Modal } from "@/components/ui/Modal";
import { VoicePlayer } from "@/components/voice/VoicePlayer";

export function SampleCallModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Hear a Sample Call" size="lg" dark>
      <div className="p-5 sm:p-6">
        <VoicePlayer sphereSize={260} />
      </div>
    </Modal>
  );
}
