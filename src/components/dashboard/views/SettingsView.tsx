import React, { useState, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Moon, Sun, Bell, Volume2, User, Timer, Target, Loader2, Check, Upload, Trash2, Camera } from 'lucide-react';
import { Avatar } from '../../ui/Avatar';
import { profileService } from '../../../services/profileService';

export const SettingsView: React.FC = () => {
  const { settings, saveSettings, toggleTheme, user, saveProfile, profileSaving, settingsSaving, authUser } = useApp();

  // Local profile form state
  const [profileName, setProfileName] = useState(user.name);
  const [profileRole, setProfileRole] = useState(user.role);
  const [profileAvatarUrl, setProfileAvatarUrl] = useState(user.avatarUrl);
  const [profileTargetGpa, setProfileTargetGpa] = useState<number>(user.targetGpa ?? 3.8);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local Pomodoro duration state
  const [pomoDuration, setPomoDuration] = useState(settings.defaultPomodoroLength);
  const [pomoDurationSaved, setPomoDurationSaved] = useState(false);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setProfileError('Please upload an image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setProfileError('Image size must be less than 2MB.');
      return;
    }

    setAvatarUploading(true);
    setProfileError('');
    try {
      const publicUrl = await profileService.uploadAvatar(file);
      setProfileAvatarUrl(publicUrl);
      await saveProfile({ 
        name: profileName.trim(), 
        role: profileRole.trim(), 
        targetGpa: profileTargetGpa,
        avatarUrl: publicUrl 
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err: any) {
      setProfileError(err.message ?? 'Failed to upload image.');
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setProfileAvatarUrl('');
    try {
      await saveProfile({ 
        name: profileName.trim(), 
        role: profileRole.trim(), 
        targetGpa: profileTargetGpa,
        avatarUrl: null 
      });
    } catch (err: any) {
      setProfileError(err.message ?? 'Failed to remove avatar.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) return;
    setProfileError('');
    try {
      await saveProfile({ 
        name: profileName.trim(), 
        role: profileRole.trim(), 
        targetGpa: profileTargetGpa,
        avatarUrl: profileAvatarUrl || null 
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err: any) {
      setProfileError(err.message ?? 'Failed to save profile.');
    }
  };

  const handleSavePomoDuration = async () => {
    await saveSettings({ defaultPomodoroLength: pomoDuration });
    setPomoDurationSaved(true);
    setTimeout(() => setPomoDurationSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">

      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-soft">
        <h2 className="text-xl font-extrabold text-charcoal-900 tracking-tight">App Preferences & Settings</h2>
        <p className="text-xs font-semibold text-gray-400 mt-0.5">Customize your StudyFlow theme, notifications, and profile. All changes are persisted.</p>
      </div>

      {/* Theme */}
      <Card variant="white" className="p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800">
              {settings.theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal-900">Color Theme Mode</h3>
              <p className="text-xs font-medium text-gray-500">Switch between clean light pastel and dark mode</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
              settings.theme === 'dark'
                ? 'bg-charcoal-900 text-white shadow-sm'
                : 'bg-pastel-yellowLight text-charcoal-900 border border-yellow-300 shadow-2xs'
            }`}
          >
            {settings.theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-600" />}
            <span>{settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode (Active)'}</span>
            {settingsSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          </button>
        </div>
      </Card>

      {/* Notification + Sound Settings */}
      <Card variant="white" className="p-6 shadow-soft space-y-6">

        {/* Push Notifications */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-800"><Bell className="w-5 h-5" /></div>
            <div>
              <h3 className="text-base font-bold text-charcoal-900">Push Notifications</h3>
              <p className="text-xs font-medium text-gray-500">Receive reminders for upcoming assignment deadlines</p>
            </div>
          </div>
          <button
            onClick={() => saveSettings({ notificationsEnabled: !settings.notificationsEnabled })}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ${settings.notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Sound */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 text-blue-800"><Volume2 className="w-5 h-5" /></div>
            <div>
              <h3 className="text-base font-bold text-charcoal-900">Pomodoro Timer Chime</h3>
              <p className="text-xs font-medium text-gray-500">Play alert sound when focus or break interval finishes</p>
            </div>
          </div>
          <button
            onClick={() => saveSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ${settings.soundEnabled ? 'bg-emerald-500' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </Card>

      {/* Default Pomodoro Duration */}
      <Card variant="white" className="p-6 shadow-soft">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-yellow-100 text-yellow-800"><Timer className="w-5 h-5" /></div>
          <div>
            <h3 className="text-base font-bold text-charcoal-900">Default Pomodoro Duration</h3>
            <p className="text-xs font-medium text-gray-500">Work session length in minutes (also updates the Focus Timer)</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={5}
            max={60}
            step={5}
            value={pomoDuration}
            onChange={(e) => setPomoDuration(Number(e.target.value))}
            className="flex-1 accent-amber-500"
          />
          <span className="text-xl font-black text-charcoal-900 min-w-[48px]">{pomoDuration}m</span>
          <Button
            variant="pastel-yellow"
            size="sm"
            onClick={handleSavePomoDuration}
            disabled={settingsSaving}
            className="font-bold text-charcoal-900"
          >
            {pomoDurationSaved ? <><Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />Saved</> : settingsSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save'}
          </Button>
        </div>
      </Card>

      {/* Student Profile */}
      <Card variant="white" className="p-6 shadow-soft">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-gray-100 text-charcoal-900"><User className="w-5 h-5" /></div>
          <div>
            <h3 className="text-base font-bold text-charcoal-900">Student Profile</h3>
            <p className="text-xs font-medium text-gray-500">Update your avatar, display name, major, and academic target GPA</p>
          </div>
        </div>

        {/* Avatar Section */}
        <div className="flex items-center gap-5 p-4 rounded-2xl bg-gray-50/80 border border-gray-100 mb-6">
          <Avatar src={profileAvatarUrl || user.avatarUrl} alt={profileName || user.name} size="lg" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-charcoal-900">Profile Avatar</h4>
            <p className="text-[11px] text-gray-500 mb-2">Upload a custom profile photo (PNG, JPG, max 2MB) or use initial badges.</p>
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-charcoal-900 hover:bg-gray-50 shadow-2xs transition-all disabled:opacity-50"
              >
                {avatarUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5 text-amber-500" />}
                <span>{avatarUploading ? 'Uploading...' : 'Upload Photo'}</span>
              </button>
              {(profileAvatarUrl || user.avatarUrl) && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-100 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {profileError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{profileError}</div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Student Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Academic Major / Role</label>
              <input
                type="text"
                value={profileRole}
                onChange={(e) => setProfileRole(e.target.value)}
                placeholder="e.g. Computer Science Major"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
            </div>
          </div>

          {/* Target GPA */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200/70">
            <Target className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <div className="flex-1">
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Target GPA (for reference only)</label>
              <p className="text-[11px] text-amber-700 mb-2">
                This is your aspiration GPA. It does NOT affect your calculated GPA, which is derived from your real grade entries.
              </p>
              <input
                type="number"
                min={0}
                max={4}
                step={0.1}
                value={profileTargetGpa}
                onChange={(e) => setProfileTargetGpa(Number(e.target.value))}
                className="w-28 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-charcoal-900 font-bold"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            {!authUser && (
              <span className="text-xs text-amber-600 font-semibold">Sign in to persist profile changes.</span>
            )}
            <Button
              type="submit"
              variant="pastel-yellow"
              size="sm"
              disabled={profileSaving}
              className="font-bold text-charcoal-900"
            >
              {profileSaved ? (
                <><Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />Saved</>
              ) : profileSaving ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />Saving…</>
              ) : (
                'Save Profile'
              )}
            </Button>
          </div>
        </form>
      </Card>

    </div>
  );
};
