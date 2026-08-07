"use client";

import Modal from "@/components/Modal";
import TermsContent from "@/components/TermsContent";

/**
 * Terms shown without leaving the page — on the booking page, navigating to
 * /terms would discard the guest's seat selection and half-filled form.
 *
 * The footer is the caller's, because the two callers ask for different things:
 * booking wants an agreement, the home page welcome wants a dismissal.
 */
export default function TermsDialog({
  open,
  onClose,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  footer: React.ReactNode;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Restaurant Terms & Conditions"
      closeLabel="Close terms and conditions"
      footer={footer}
    >
      <TermsContent />
    </Modal>
  );
}
