import { supabase } from '../lib/supabase';

export interface UserSettingsData {
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  defaultPomodoroMin: number;
}

export interface UpdateSettingsInput {
  theme?: 'light' | 'dark';
  notificationsEnabled?: boolean;
  soundEnabled?: boolean;
  defaultPomodoroMin?: number;
}

function mapRow(row: any): UserSettingsData {
  return {
    theme: row.theme ?? 'light',
    notificationsEnabled: row.notifications_enabled ?? true,
    soundEnabled: row.sound_enabled ?? true,
    defaultPomodoroMin: Number(row.default_pomodoro_min ?? 25),
  };
}

export const settingsService = {
  async getSettings(): Promise<UserSettingsData | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // row not found yet
      throw new Error(error.message);
    }
    return mapRow(data);
  },

  async updateSettings(input: UpdateSettingsInput): Promise<UserSettingsData> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (input.theme !== undefined) updates.theme = input.theme;
    if (input.notificationsEnabled !== undefined) updates.notifications_enabled = input.notificationsEnabled;
    if (input.soundEnabled !== undefined) updates.sound_enabled = input.soundEnabled;
    if (input.defaultPomodoroMin !== undefined) updates.default_pomodoro_min = input.defaultPomodoroMin;

    // Upsert in case the row was not created by the trigger
    const { data, error } = await supabase
      .from('user_settings')
      .upsert({ user_id: user.id, ...updates }, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapRow(data);
  },
};
