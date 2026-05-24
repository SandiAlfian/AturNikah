"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface NotificationPreferences {
  email: boolean;
  push: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

interface SettingsState {
  notifications: NotificationPreferences;
  setEmailNotifications: (enabled: boolean) => void;
  setPushNotifications: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setVibrationEnabled: (enabled: boolean) => void;
  resetAllSettings: () => void;
}

const defaultNotifications: NotificationPreferences = {
  email: true,
  push: true,
  soundEnabled: true,
  vibrationEnabled: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notifications: defaultNotifications,

      setEmailNotifications: (enabled) =>
        set((state) => ({
          notifications: { ...state.notifications, email: enabled },
        })),

      setPushNotifications: (enabled) =>
        set((state) => ({
          notifications: { ...state.notifications, push: enabled },
        })),

      setSoundEnabled: (enabled) =>
        set((state) => ({
          notifications: { ...state.notifications, soundEnabled: enabled },
        })),

      setVibrationEnabled: (enabled) =>
        set((state) => ({
          notifications: { ...state.notifications, vibrationEnabled: enabled },
        })),

      resetAllSettings: () =>
        set({
          notifications: defaultNotifications,
        }),
    }),
    {
      name: "aturnikah-settings",
    }
  )
);
