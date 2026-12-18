'use client';

import React, { useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  icon: React.ReactNode;
  iconContainerClassName?: string;
  confirmButtonClassName?: string;
  onConfirm: () => void;
  isLoading?: boolean;
}

function forceUnlockBody() {
  if (typeof document === 'undefined') return;
  document.body.style.pointerEvents = '';
  document.body.style.overflow = '';
  document.body.removeAttribute('data-pointer-events');
  document.body.removeAttribute('data-scroll-locked');

  // إزالة أي inert عالق على الحاويات الخلفية
  document.querySelectorAll('[data-radix-focus-guard]').forEach((el) => {
    if (el instanceof HTMLElement) el.style.pointerEvents = 'none';
  });
}

export function ConfirmActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = 'تأكيد العملية',
  cancelText = 'تراجع',
  icon,
  iconContainerClassName,
  confirmButtonClassName,
  onConfirm,
  isLoading = false,
}: ConfirmActionDialogProps) {
  useEffect(() => {
    if (!open) {
      forceUnlockBody();
      const t1 = setTimeout(forceUnlockBody, 50);
      const t2 = setTimeout(forceUnlockBody, 250);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [open]);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      requestAnimationFrame(() => forceUnlockBody());
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          forceUnlockBody();
        }}
        onEscapeKeyDown={() => forceUnlockBody()}
        className="p-0 border-none bg-background shadow-2xl rounded-xl overflow-hidden max-w-[92vw] sm:max-w-[420px] outline-none"
        dir="rtl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div
              className={cn(
                'w-20 h-20 rounded-full flex items-center justify-center shadow-inner',
                iconContainerClassName
              )}
            >
              {icon}
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-foreground">{title}</h3>
              <div className="text-[12px] font-bold text-muted-foreground leading-relaxed">
                {description}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              type="button"
              disabled={isLoading}
              onClick={() => {
                onConfirm();
                handleOpenChange(false);
              }}
              className={cn(
                'w-full h-14 bg-primary hover:bg-accent text-white font-black text-sm shadow-lg active:scale-95 transition-all',
                confirmButtonClassName
              )}
            >
              {confirmText}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isLoading}
              onClick={() => handleOpenChange(false)}
              className="w-full h-12 text-muted-foreground font-bold text-xs"
            >
              {cancelText}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
