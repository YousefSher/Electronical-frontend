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

    if (this.connection && this.connection.state === signalR.HubConnectionState.Connecting) {
      console.log("SignalR already connecting, waiting...");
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
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: retryContext => {
          if (retryContext.elapsedMilliseconds < 60000) {
            return Math.random() * 3000 + 2000;
          } else {
            return 10000;
          }
        }
      })
      .configureLogging(signalR.LogLevel.Information)
      .build();
    this.connection.serverTimeoutInMilliseconds = 120000;
    this.connection.keepAliveIntervalInMilliseconds = 30000;
    this.connection.on("ReceiveMessage", (data) => {
      console.log("SignalR: ReceiveMessage event fired", data);
      this.messageCallbacks.forEach(callback => callback(data));
    });
    this.connection.on("ReceiveNotification", (data) => {
      console.log("SignalR: ReceiveNotification event fired", data);
      this.notificationCallbacks.forEach(callback => callback(data));
    });
    this.connection.onreconnecting(error => {
      console.log("SignalR reconnecting:", error);
    });

    this.connection.onreconnected(connectionId => {
      console.log("SignalR reconnected:", connectionId);
    });

    this.connection.onclose(error => {
      console.log("SignalR connection closed:", error);
      setTimeout(async () => {
        if (this.connection && this.connection.state === signalR.HubConnectionState.Disconnected) {
          try {
            console.log("Attempting manual reconnect after closure...");
            await this.connection.start();
          } catch (err) {
            console.error("Manual reconnect failed", err);
          }
        }
      }, 5000);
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
    const callbackString = callback.toString();
    if (!this.messageCallbacks.some(cb => cb.toString() === callbackString)) {
      this.messageCallbacks.push(callback);
    }
  }
  onNotification(callback) {
    const callbackString = callback.toString();
    if (!this.notificationCallbacks.some(cb => cb.toString() === callbackString)) {
      this.notificationCallbacks.push(callback);
    }
  }
  removeMessageCallback(callback) {
    const callbackString = callback.toString();
    this.messageCallbacks = this.messageCallbacks.filter(cb => cb.toString() !== callbackString);
  }
  removeNotificationCallback(callback) {
    const callbackString = callback.toString();
    this.notificationCallbacks = this.notificationCallbacks.filter(cb => cb.toString() !== callbackString);
  }
  getConnectionState() {
    return this.connection ? this.connection.state : signalR.HubConnectionState.Disconnected;
  }
}
export const signalRService = new SignalRService();
