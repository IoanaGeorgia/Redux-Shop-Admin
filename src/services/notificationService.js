class NotificationService {
  constructor() {
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  show(message, type = 'info', duration = 4000) {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    this.listeners.forEach((listener) =>
      listener({ id, message, type, duration })
    );
  }


  success(message, duration) {
    this.show(message, 'success', duration);
  }

  error(message, duration) {
    this.show(message, 'error', duration);
  }

  info(message, duration) {
    this.show(message, 'info', duration);
  }

  warning(message, duration) {
    this.show(message, 'warning', duration);
  }
}

export const notification = new NotificationService();