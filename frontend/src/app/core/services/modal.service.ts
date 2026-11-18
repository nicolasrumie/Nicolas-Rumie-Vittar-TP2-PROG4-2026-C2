import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ModalType = 'success' | 'error' | 'warning' | 'info';

export interface ModalOptions {
  title: string;
  message: string;
  type?: ModalType;
  isConfirm?: boolean;
  confirmText?: string;
  cancelText?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  private modalState = new BehaviorSubject<{
    isOpen: boolean;
    options: ModalOptions;
  }>({
    isOpen: false,
    options: { title: '', message: '' },
  });

  public modalState$ = this.modalState.asObservable();
  private confirmResolve: ((value: boolean) => void) | null = null;

  show(options: ModalOptions): void {
    if (this.confirmResolve) {
      this.confirmResolve(false);
      this.confirmResolve = null;
    }
    this.modalState.next({
      isOpen: true,
      options: {
        type: 'info',
        confirmText: 'Aceptar',
        ...options,
      },
    });
  }

  showSuccess(title: string, message: string): void {
    this.show({ title, message, type: 'success' });
  }

  showError(title: string, message: string): void {
    this.show({ title, message, type: 'error' });
  }

  showWarning(title: string, message: string): void {
    this.show({ title, message, type: 'warning' });
  }

  showInfo(title: string, message: string): void {
    this.show({ title, message, type: 'info' });
  }

  confirm(
    title: string,
    message: string,
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
  ): Promise<boolean> {
    if (this.confirmResolve) {
      this.confirmResolve(false);
      this.confirmResolve = null;
    }

    this.show({
      title,
      message,
      type: 'warning',
      isConfirm: true,
      confirmText,
      cancelText,
    });

    return new Promise((resolve) => {
      this.confirmResolve = resolve;
    });
  }

  handleConfirm(): void {
    if (this.confirmResolve) {
      this.confirmResolve(true);
      this.confirmResolve = null;
    }
    this.close();
  }

  handleCancel(): void {
    if (this.confirmResolve) {
      this.confirmResolve(false);
      this.confirmResolve = null;
    }
    this.close();
  }

  close(): void {
    if (this.confirmResolve) {
      this.confirmResolve(false);
      this.confirmResolve = null;
    }
    this.modalState.next({
      isOpen: false,
      options: { title: '', message: '' },
    });
  }
}

