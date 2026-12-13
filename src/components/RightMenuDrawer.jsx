import React from 'react';
import {
  X,
  UserCircle,
  PlusCircle,
  LayoutDashboard,
  Settings,
  LogOut,
  ShieldCheck,
  Sliders,
  Bell,
  Wifi
} from 'lucide-react';

export default function RightMenuDrawer({
  isOpen,
  onClose,
  user,
  myCommunities,
  settings,
  onUpdateSettings,
  onOpenCreateCommunity,
  onOpenStudio,
  onLogout
}) {
  if (!isOpen) return null;

  const toggleSetting = (key) => {
    onUpdateSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="bg-cream border-l-2 border-sage w-full max-w-md h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between">
        <div className="space-y-6">
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 border-b border-sage/60">
            <span className="font-display text-xl font-bold text-forest-dark">
              Account &amp; Platform Menu
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border border-sage flex items-center justify-center text-slate-700 hover:bg-terracotta hover:text-cream"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 1. Account Profile Card */}
          <div className="bg-white rounded-2xl border border-sage p-4 space-y-2 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-forest text-cream flex items-center justify-center font-display text-lg font-bold">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-base text-slate-900 truncate">{user.username}</div>
                <div className="text-xs font-mono text-terracotta font-semibold">{user.userId}</div>
                <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
              </div>
            </div>
            <div className="pt-2 flex items-center justify-between text-[11px]">
              <span className="px-2.5 py-0.5 rounded-full bg-sage/30 text-forest-dark font-bold">
                {myCommunities.length > 0 ? 'Audience + Community Head' : 'Common Audience Member'}
              </span>
              <span className="text-slate-500">{user.city}</span>
            </div>
          </div>

          {/* 2. Community Head Actions (Just like YouTube "Create a Channel" / "YouTube Studio") */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Creator &amp; Community Space
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreateCommunity();
              }}
              className="w-full p-3.5 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-cream font-bold text-sm flex items-center justify-between shadow-sm transition"
            >
              <span className="flex items-center gap-2.5">
                <PlusCircle className="w-5 h-5" />
                <span>Create Your Community</span>
              </span>
              <span className="text-xs bg-black/20 px-2 py-0.5 rounded-full">+ New</span>
            </button>

            {myCommunities.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStudio();
                }}
                className="w-full p-3.5 rounded-2xl bg-forest hover:bg-forest-dark text-cream font-bold text-sm flex items-center justify-between shadow-sm transition"
              >
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-5 h-5" />
                  <span>Community Manager Studio</span>
                </span>
                <span className="text-xs bg-sage/30 px-2 py-0.5 rounded-full">
                  {myCommunities.length} Active
                </span>
              </button>
            )}
          </div>

          {/* 3. Media Platform Settings (YouTube & Instagram Inspired) */}
          <div className="bg-white rounded-2xl border border-sage p-4 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest-dark">
              <Settings className="w-4 h-4 text-forest" />
              <span>Media Platform Settings</span>
            </div>

            {/* Video Streaming Quality */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Sliders className="w-4 h-4 text-forest" />
                <span>Video Streaming Quality</span>
              </div>
              <select
                value={settings.videoQuality}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, videoQuality: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg bg-cream border border-sage text-xs font-semibold"
              >
                <option value="Auto (1080p HD)">Auto (1080p HD)</option>
                <option value="Original Lossless">Original Lossless</option>
                <option value="Data Saver (480p)">Data Saver (480p)</option>
              </select>
            </div>

            {/* Toggle Switches */}
            {[
              {
                key: 'autoplayVideos',
                label: 'Autoplay Next Community Video',
                icon: Wifi
              },
              {
                key: 'dataSaverMode',
                label: 'Mobile Data Saver Mode',
                icon: ShieldCheck
              },
              {
                key: 'meetupAlerts',
                label: 'Local GPS Meetup Notifications',
                icon: Bell
              },
              {
                key: 'shareExactGps',
                label: 'Precise City GPS on India Map',
                icon: UserCircle
              }
            ].map((item) => {
              const Icon = item.icon;
              const enabled = Boolean(settings[item.key]);
              return (
                <div key={item.key} className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <Icon className="w-4 h-4 text-forest" />
                    <span>{item.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSetting(item.key)}
                    className={`w-11 h-6 rounded-full transition p-0.5 ${
                      enabled ? 'bg-forest' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-cream shadow transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sign Out Footer */}
        <div className="pt-6 border-t border-sage/50 mt-6">
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2.5 rounded-xl bg-white hover:bg-terracotta hover:text-cream border border-sage text-xs font-bold text-slate-800 flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of MCConnect</span>
          </button>
        </div>
      </div>
    </div>
  );
}
