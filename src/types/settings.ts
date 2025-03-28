export interface UserSettings {
  id: string;
  userId: string;
  theme: 'light' | 'dark';
  timeFormat: '12h' | '24h';
  defaultStartTime: string; // HH:MM format
  defaultEndTime: string;   // HH:MM format
  weekendDays: number[];    // 0 = Sunday, 6 = Saturday
  browserNotifications: boolean;
  createdAt: string;
  updatedAt: string;
}

export type UserSettingsUpdate = Omit<Partial<UserSettings>, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

export const DEFAULT_SETTINGS: Omit<UserSettings, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
  theme: 'light',
  timeFormat: '12h',
  defaultStartTime: '09:00',
  defaultEndTime: '17:00',
  weekendDays: [0, 6], // Sunday and Saturday
  browserNotifications: true
};
