import { useState, useEffect } from 'react';
import { notification } from '../services/notificationService';

export default function NotificationContainer() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const unsubscribe = notification.subscribe((newNotification) => {
      setItems((prev) => [...prev, newNotification]);

      setTimeout(() => {
        setItems((prev) => items.filter((item) => item.id !== newNotification.id));
      }, newNotification.duration || 4000);
    });

    return () => unsubscribe();
  }, []);

  const removeNotification = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  if (items.length === 0) return null;

  return (
    <div className="notification-container">
      {items.map((item) => (
        <div key={item.id} className={`notification-toast ${item.type}`}>
          <span className="notification-message">{item.message}</span>
          <button
            className="notification-close"
            onClick={() => removeNotification(item.id)}
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}