import * as signalR from "@microsoft/signalr";
import { authStore } from "../setup/app-context-manager/authStore.js";

class SignalRService {
  constructor() {
    this.connection = null;
    this.messageCallbacks = [];
    this.notificationCallbacks = [];
  }

  async startConnection() {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      console.log("SignalR already connected");
      return this.connection;
    }

    const token = authStore.getToken();
    const apiUrl = process.env.REACT_APP_API_URL || "https://localhost:7001";

    console.log("Starting SignalR connection to:", `${apiUrl}/hubs/realtime`);
    console.log("Token present:", !!token);

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${apiUrl}/hubs/realtime`, {
        accessTokenFactory: () => {
          const currentToken = authStore.getToken();
          console.log("Access token factory called, token present:", !!currentToken);
          return currentToken;
        },
        skipNegotiation: false,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.ServerSentEvents,
      })
      .withAutomaticReconnect([0, 2000, 10000, 30000]) // Retry intervals: 0s, 2s, 10s, 30s
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // Set up event handlers
    this.connection.on("ReceiveMessage", (data) => {
      console.log("SignalR: ReceiveMessage event fired", data);
      this.messageCallbacks.forEach(callback => callback(data));
    });

    this.connection.on("ReceiveNotification", (data) => {
      console.log("SignalR: ReceiveNotification event fired", data);
      this.notificationCallbacks.forEach(callback => callback(data));
    });

    // Connection state logging
    this.connection.onreconnecting(error => {
      console.log("SignalR reconnecting:", error);
    });

    this.connection.onreconnected(connectionId => {
      console.log("SignalR reconnected:", connectionId);
    });

    this.connection.onclose(error => {
      console.log("SignalR connection closed:", error);
    });

    try {
      await this.connection.start();
      console.log("SignalR Connected successfully");
      return this.connection;
    } catch (err) {
      console.error("SignalR Connection Error: ", err);
      throw err;
    }
  }

  async stopConnection() {
    if (this.connection) {
      try {
        await this.connection.stop();
        console.log("SignalR Disconnected");
      } catch (err) {
        console.error("SignalR Disconnect Error: ", err);
      }
    }
  }

  onMessage(callback) {
    // Check if callback already exists to prevent duplicates
    if (!this.messageCallbacks.includes(callback)) {
      this.messageCallbacks.push(callback);
    }
  }

  onNotification(callback) {
    // Check if callback already exists to prevent duplicates
    if (!this.notificationCallbacks.includes(callback)) {
      this.notificationCallbacks.push(callback);
    }
  }

  removeMessageCallback(callback) {
    this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
  }

  removeNotificationCallback(callback) {
    this.notificationCallbacks = this.notificationCallbacks.filter(cb => cb !== callback);
  }

  getConnectionState() {
    return this.connection ? this.connection.state : signalR.HubConnectionState.Disconnected;
  }
}

// Export singleton instance
export const signalRService = new SignalRService();
