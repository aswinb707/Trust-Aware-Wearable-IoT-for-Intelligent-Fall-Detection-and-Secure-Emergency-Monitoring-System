// Dummy notification service (Firebase Cloud Messaging / Telegram / SMS mock)

export const notificationService = {
  async sendPush(title, body, severity = 'Normal') {
    return {
      id: `notif-${Date.now()}`,
      title,
      body,
      severity,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  },
};
