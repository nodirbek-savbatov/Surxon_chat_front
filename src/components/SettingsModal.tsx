import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { X, User, LogOut, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);
  const { theme, setTheme } = useThemeStore();

  const [editEmail, setEditEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(user?.email || '');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  
  // Settings state
  const [ghostMode, setGhostMode] = useState(user?.ghostMode || false);
  const [hideFromSearch, setHideFromSearch] = useState(user?.hideFromSearch || false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    i18n.changeLanguage(e.target.value);
  };

  const handleUpdateEmail = async () => {
    if (newEmail === user?.email) return setEditEmail(false);
    try {
      setLoading(true);
      const res = await api.put('/users/email', { email: newEmail });
      login({ ...user!, email: res.data.email, isEmailVerified: res.data.isEmailVerified }, token!);
      setEditEmail(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error updating email');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    try {
      setLoading(true);
      await api.post('/auth/send-otp');
      setOtpSent(true);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error sending OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      setLoading(true);
      await api.post('/auth/verify-otp', { otp });
      login({ ...user!, isEmailVerified: true }, token!);
      setOtpSent(false);
      setOtp('');
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSetting = async (key: 'ghostMode' | 'hideFromSearch', value: boolean) => {
    try {
      const payload = {
        ghostMode: key === 'ghostMode' ? value : ghostMode,
        hideFromSearch: key === 'hideFromSearch' ? value : hideFromSearch,
      };
      
      const res = await api.put('/users/settings', payload);
      
      if (key === 'ghostMode') setGhostMode(res.data.ghostMode);
      if (key === 'hideFromSearch') setHideFromSearch(res.data.hideFromSearch);
      
      login({ ...user!, ghostMode: res.data.ghostMode, hideFromSearch: res.data.hideFromSearch }, token!);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface w-full max-w-md rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-secondary">
          <h2 className="text-xl font-semibold text-text">{t('settings')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full transition-colors text-muted hover:text-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
          
          {error && (
            <div className="bg-red-500/10 text-red-500 p-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}

          {/* Profile Section */}
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-primary rounded-full mb-3 flex items-center justify-center text-3xl text-white font-bold overflow-hidden shadow-lg">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12" />
              )}
            </div>
            <h3 className="text-xl font-bold text-text">{user?.username}</h3>
          </div>

          {/* Email Settings */}
          <div className="bg-background rounded-xl p-4 border border-secondary">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-muted">{t('email')}</span>
              {!editEmail && (
                <button onClick={() => setEditEmail(true)} className="text-primary text-sm hover:underline">
                  {t('edit')}
                </button>
              )}
            </div>

            {editEmail ? (
              <div className="flex gap-2 mb-2">
                <input 
                  type="email" 
                  value={newEmail} 
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="flex-1 bg-surface border border-secondary rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary text-text"
                />
                <button 
                  onClick={handleUpdateEmail}
                  disabled={loading}
                  className="bg-primary text-white px-3 py-1.5 rounded-lg text-sm hover:bg-primary/90"
                >
                  {t('save')}
                </button>
              </div>
            ) : (
              <div className="text-text mb-3">{user?.email}</div>
            )}

            {!user?.isEmailVerified ? (
              <div className="bg-yellow-500/10 border border-yellow-500/30 p-3 rounded-lg flex flex-col gap-2">
                <div className="flex items-center text-yellow-600 dark:text-yellow-400 text-sm">
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  {t('notVerified')}
                </div>
                
                {otpSent ? (
                  <div className="flex gap-2 mt-1">
                    <input 
                      type="text" 
                      placeholder={t('enterOtp')}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="flex-1 bg-surface border border-secondary rounded-lg px-3 py-1.5 text-sm focus:outline-none"
                    />
                    <button 
                      onClick={handleVerifyOtp}
                      disabled={loading}
                      className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm"
                    >
                      {t('verify')}
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="self-start text-sm bg-surface border border-secondary px-3 py-1.5 rounded-lg hover:bg-secondary transition-colors"
                  >
                    {t('sendOtp')}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center text-green-500 text-sm mt-1">
                <CheckCircle className="w-4 h-4 mr-1.5" />
                {t('verified')}
              </div>
            )}
          </div>

          {/* Preferences */}
          <div className="bg-background rounded-xl p-4 border border-secondary space-y-4">
            
            {/* Language */}
            <div className="flex items-center justify-between">
              <span className="text-text">{t('language')}</span>
              <select 
                value={i18n.language} 
                onChange={handleLanguageChange}
                className="bg-surface border border-secondary rounded-lg px-2 py-1 text-sm focus:outline-none text-text"
              >
                <option value="uz">O'zbek</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* Theme */}
            <div className="flex items-center justify-between">
              <span className="text-text">{t('theme')}</span>
              <select 
                value={theme} 
                onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                className="bg-surface border border-secondary rounded-lg px-2 py-1 text-sm focus:outline-none text-text"
              >
                <option value="light">{t('light')}</option>
                <option value="dark">{t('dark')}</option>
              </select>
            </div>

            <hr className="border-secondary" />

            {/* Ghost Mode */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-text">{t('ghostMode')}</div>
                <div className="text-xs text-muted">{t('ghostModeDesc')}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={ghostMode}
                  onChange={(e) => handleToggleSetting('ghostMode', e.target.checked)}
                />
                <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            {/* Hide From Search */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-text">{t('hideFromSearch')}</div>
                <div className="text-xs text-muted">{t('hideFromSearchDesc')}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={hideFromSearch}
                  onChange={(e) => handleToggleSetting('hideFromSearch', e.target.checked)}
                />
                <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

          </div>

          {/* Logout */}
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 py-3 rounded-xl transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            {t('logout')}
          </button>

        </div>
      </div>
    </div>
  );
}
