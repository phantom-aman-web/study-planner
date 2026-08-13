import { supabase } from '../lib/supabase';

export interface UserProfileData {
  id: string;
  fullName: string;
  roleMajor: string;
  avatarUrl: string | null;
  targetGpa: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileInput {
  fullName?: string;
  roleMajor?: string;
  avatarUrl?: string | null;
  targetGpa?: number;
}

function mapRow(row: any): UserProfileData {
  return {
    id: row.id,
    fullName: row.full_name ?? '',
    roleMajor: row.role_major ?? 'Student',
    avatarUrl: row.avatar_url ?? null,
    targetGpa: Number(row.target_gpa ?? 3.8),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const profileService = {
  async getProfile(): Promise<UserProfileData | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // row not found
      throw new Error(error.message);
    }
    return mapRow(data);
  },

  async updateProfile(input: UpdateProfileInput): Promise<UserProfileData> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (input.fullName !== undefined) updates.full_name = input.fullName;
    if (input.roleMajor !== undefined) updates.role_major = input.roleMajor;
    if (input.avatarUrl !== undefined) updates.avatar_url = input.avatarUrl;
    if (input.targetGpa !== undefined) updates.target_gpa = input.targetGpa;

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapRow(data);
  },

  async uploadAvatar(file: File): Promise<string> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const fileExt = file.name.split('.').pop() || 'png';
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      // If bucket does not exist or upload failed, convert to compressed base64 data URL
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return data.publicUrl;
  },
};
