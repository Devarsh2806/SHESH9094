import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { User, Camera, ShieldCheck, Trophy, Sparkles } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { UserProfile } from '../../types';
import { api } from '../../api/client';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useSelector((s: RootState) => s.auth);
  const [profile, setProfile] = useState<UserProfile>({
    id: 0,
    user_id: 0,
    bio: '',
    target_exam_year: new Date().getFullYear() + 1,
    visibility: 'public',
    full_name: '',
    current_streak: 0,
    highest_streak: 0,
    role_clearance: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.user.getProfile()
      .then((res: UserProfile) => {
        setProfile(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    try {
      await api.user.updateProfile({
        bio: profile.bio,
        target_exam_year: profile.target_exam_year,
        visibility: profile.visibility
      });
      toast.success("Profile footprint secured.");
    } catch {
      toast.error("An error occurred aligning your footprint.");
    }
  };

  if (loading) return <AppLayout><div className="flex h-[80vh] items-center justify-center"><Sparkles className="animate-spin text-[hsl(var(--clr-primary))]" size={32} /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto py-8 text-[hsl(var(--text-primary))]">

        {/* Cover & Avatar Header */}
        <div className="relative rounded-3xl overflow-hidden mb-16 shadow-2xl">
          <div className="h-48 md:h-64 bg-linear-to-r from-blue-900 via-indigo-900 to-purple-900" />
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl text-white font-bold flex items-center gap-2 text-sm border border-white/20">
            <ShieldCheck size={16} className="text-emerald-400" />
            {profile.role_clearance} NODE
          </div>

          <div className="absolute -bottom-12 left-10 flex items-end gap-6">
            <div className="w-32 h-32 rounded-3xl bg-[hsl(var(--bg-elevated))] p-2 border-4 border-[hsl(var(--bg-base))] relative group cursor-pointer shadow-xl">
              <div className="w-full h-full rounded-[1.25rem] bg-linear-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                <User size={48} className="text-white/50" />
              </div>
              <div className="absolute inset-2 bg-black/60 rounded-[1.25rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white flex-col gap-1">
                <Camera size={20} />
                <span className="text-[10px] font-bold tracking-wider">CHANGE</span>
              </div>
            </div>
            <div className="mb-14 text-white drop-shadow-lg">
              <h1 className="text-3xl md:text-4xl font-black">{profile.full_name || 'Anonymous Intelligence'}</h1>
              <p className="text-white/80 font-mono text-sm tracking-widest uppercase mt-1 opacity-90">{user?.email}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2 md:px-10">
          {/* Stats Column */}
          <div className="md:col-span-1 space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-xs font-black tracking-widest uppercase text-[hsl(var(--text-muted))] mb-4 border-b border-[hsl(var(--border-subtle))] pb-2">Intelligence Footprint</h3>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center">🔥</div>
                  <div className="text-sm font-bold">Active Streak</div>
                </div>
                <div className="font-mono text-xl">{profile.current_streak}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center"><Trophy size={18} /></div>
                  <div className="text-sm font-bold">Highest Streak</div>
                </div>
                <div className="font-mono text-xl">{profile.highest_streak}</div>
              </div>
            </div>
          </div>

          {/* Edit Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="glass-card p-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-black tracking-widest uppercase text-[hsl(var(--text-muted))] mb-2">Professional Biography</label>
                  <textarea
                    value={profile.bio || ''}
                    onChange={e => setProfile({ ...profile, bio: e.target.value })}
                    placeholder="Describe your research interests..."
                    className="w-full h-32 bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-subtle))] rounded-xl p-4 text-[hsl(var(--text-primary))] focus:border-[hsl(var(--clr-primary))] outline-none transition-colors resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black tracking-widest uppercase text-[hsl(var(--text-muted))] mb-2">Target Exam Year</label>
                    <input
                      type="number"
                      value={profile.target_exam_year || 2026}
                      onChange={e => setProfile({ ...profile, target_exam_year: parseInt(e.target.value) })}
                      className="w-full bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-subtle))] rounded-xl p-4 text-[hsl(var(--text-primary))] font-mono focus:border-[hsl(var(--clr-primary))] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black tracking-widest uppercase text-[hsl(var(--text-muted))] mb-2">Public Visibility</label>
                    <select
                      value={profile.visibility}
                      onChange={e => setProfile({ ...profile, visibility: e.target.value })}
                      className="w-full bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-subtle))] rounded-xl p-4 text-[hsl(var(--text-primary))] focus:border-[hsl(var(--clr-primary))] outline-none"
                    >
                      <option value="public">Global Node visible</option>
                      <option value="private">Ghost Protocol (Hidden)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-6 border-t border-[hsl(var(--border-subtle))] flex justify-end">
                  <button
                    onClick={handleSave}
                    className="btn-primary hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] px-10 py-3 text-sm font-black tracking-widest uppercase"
                  >
                    Deploy Footprint
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
