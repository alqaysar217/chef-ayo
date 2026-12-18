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

/**
 * مكوّن تأكيد العمليات المشترك بتصميم دائري وأنيق.
 * يعالج مشكلة تجمد النظام عبر فك قفل التفاعل قسرياً عند الإغلاق.
 */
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
  
  // وظيفة لفك قفل التفاعل عن الصفحة لضمان عدم التجمد
  const releaseLock = () => {
    if (typeof document !== 'undefined') {
      document.body.style.pointerEvents = '';
      document.body.style.overflow = '';
    }
  };

  useEffect(() => {
    if (!open) {
      // فك القفل فور إغلاق النافذة وبعد تأخير بسيط لضمان انتهاء أنيميشن الإغلاق
      releaseLock();
      const timer = setTimeout(releaseLock, 150);
      return () => clearTimeout(timer);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(val) => {
      onOpenChange(val);
      if (!val) releaseLock();
    }}>
      <DialogContent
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
                releaseLock();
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
              onClick={() => onOpenChange(false)}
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
