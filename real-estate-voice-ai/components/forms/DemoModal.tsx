"use client";
import { Modal } from "@/components/ui/Modal";
import { DemoForm } from "@/components/forms/DemoForm";

export function DemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Book a Demo">
      <DemoForm onDone={onClose} />
    </Modal>
  );
}
