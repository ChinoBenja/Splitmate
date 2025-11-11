export interface Notification {
  id: string;
  name: string;
  message: string;
  type: string;
  timestamp: Date;
  read: boolean;
  userId: Promise<string> | undefined;
}
