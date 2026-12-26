import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  testId: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, closeLabel, testId, children }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="modal" aria-describedby={undefined} data-testid={testId}>
          <header>
            <Dialog.Title className="display">{title}</Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label={closeLabel} data-testid="button-close-dialog">
              <X size={21} />
            </Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
