import { useState } from 'react';
import { Sun, Moon, Monitor, Bell, Lock, Globe, Palette, Save } from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button } from '../components/ui';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { cn } from '../lib/utils';

type ThemeOption = 'light' | 'dark' | 'system';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();

  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>(
    theme === 'light' ? 'light' : 'dark'
  );
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    updates: false,
  });

  const handleThemeChange = (newTheme: ThemeOption) => {
    setSelectedTheme(newTheme);
    if (newTheme !== 'system') {
      setTheme(newTheme);
    }
    addToast('success', 'Theme updated');
  };

  const handleSaveNotifications = () => {
    addToast('success', 'Notification preferences saved');
  };

  return (
    <DashboardLayout title="Settings">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">Settings</h2>
        <p className="text-secondary-500 dark:text-secondary-400 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Palette className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <CardTitle>Appearance</CardTitle>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                Customize how the app looks
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { id: 'light', label: 'Light', icon: Sun, description: 'Light mode for daytime use' },
              { id: 'dark', label: 'Dark', icon: Moon, description: 'Dark mode for low-light environments' },
              { id: 'system', label: 'System', icon: Monitor, description: 'Follow system settings' },
            ].map(option => (
              <button
                key={option.id}
                onClick={() => handleThemeChange(option.id as ThemeOption)}
                className={cn(
                  'flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200',
                  selectedTheme === option.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-secondary-200 dark:border-secondary-700 hover:border-secondary-300 dark:hover:border-secondary-600'
                )}
              >
                <div
                  className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center',
                    selectedTheme === option.id
                      ? 'bg-primary-500 text-white'
                      : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-300'
                  )}
                >
                  <option.icon className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-secondary-900 dark:text-white">{option.label}</p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                    {option.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-success-100 dark:bg-success-900/30 flex items-center justify-center">
              <Bell className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <CardTitle>Notifications</CardTitle>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                Manage how you receive notifications
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              {
                key: 'email',
                label: 'Email Notifications',
                description: 'Receive email notifications for important updates',
              },
              {
                key: 'push',
                label: 'Push Notifications',
                description: 'Receive push notifications in your browser',
              },
              {
                key: 'updates',
                label: 'Product Updates',
                description: 'Receive updates about new features and improvements',
              },
            ].map(setting => (
              <div
                key={setting.key}
                className="flex items-center justify-between p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">{setting.label}</p>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">
                    {setting.description}
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotifications(prev => ({
                      ...prev,
                      [setting.key]: !prev[setting.key as keyof typeof prev],
                    }))
                  }
                  className={cn(
                    'relative w-12 h-6 rounded-full transition-colors duration-200',
                    notifications[setting.key as keyof typeof notifications]
                      ? 'bg-primary-500'
                      : 'bg-secondary-300 dark:bg-secondary-600'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-200',
                      notifications[setting.key as keyof typeof notifications]
                        ? 'left-7'
                        : 'left-1'
                    )}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-secondary-100 dark:border-secondary-700">
            <Button variant="primary" icon={<Save className="w-4 h-4" />} onClick={handleSaveNotifications}>
              Save Preferences
            </Button>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center">
              <Globe className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <CardTitle>Language & Region</CardTitle>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                Set your language and regional preferences
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Language</p>
              <p className="font-medium text-secondary-900 dark:text-white mt-1">English (US)</p>
            </div>
            <div className="p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Timezone</p>
              <p className="font-medium text-secondary-900 dark:text-white mt-1">UTC-05:00 Eastern</p>
            </div>
            <div className="p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Date Format</p>
              <p className="font-medium text-secondary-900 dark:text-white mt-1">MM/DD/YYYY</p>
            </div>
            <div className="p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Currency</p>
              <p className="font-medium text-secondary-900 dark:text-white mt-1">USD ($)</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-error-100 dark:bg-error-900/30 flex items-center justify-center">
              <Lock className="w-5 h-5 text-error-600" />
            </div>
            <div>
              <CardTitle>Security</CardTitle>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                Manage your account security settings
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
              <div>
                <p className="font-medium text-secondary-900 dark:text-white">Two-Factor Authentication</p>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                  Add an extra layer of security to your account
                </p>
              </div>
              <Button variant="secondary" size="sm">
                Enable
              </Button>
            </div>
            <div className="flex items-center justify-between p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
              <div>
                <p className="font-medium text-secondary-900 dark:text-white">Active Sessions</p>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                  Manage your active sessions across devices
                </p>
              </div>
              <Button variant="secondary" size="sm">
                Manage
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
