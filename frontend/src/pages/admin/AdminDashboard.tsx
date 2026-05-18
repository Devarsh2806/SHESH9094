import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { type RootState } from '../../store';
import { api } from '../../api/client';
import type { AdminStats, AdminUserOut } from '../../api/client';
import toast from 'react-hot-toast';
import {
  ShieldAlert, Users, TrendingUp, Crown, Search, RefreshCw,
  Trash2, Power, Shield, Star, ArrowLeft, Loader2, UserCheck,
  UserX, ChevronRight, ChevronLeft, Lock, ShieldCheck
} from 'lucide-react';

const SUPER_ADMIN_EMAIL = 'devmontu.43@gmail.com';

const StatCard = ({ label, value, sub, color, icon: Icon }: {
  label: string; value: string | number; sub: string;
  color: 'blue' | 'emerald' | 'purple' | 'amber'; icon: React.ElementType;
}) => {
  const c = {
    blue: 'from-blue-600/20 to-blue-600/5 border-blue-500/20 text-blue-400',
    emerald: 'from-emerald-600/20 to-emerald-600/5 border-emerald-500/20 text-emerald-400',
    purple: 'from-purple-600/20 to-purple-600/5 border-purple-500/20 text-purple-400',
    amber: 'from-amber-600/20 to-amber-600/5 border-amber-500/20 text-amber-400',
  };
  return (
    <div className={`bg-gradient-to-br ${c[color]} border rounded-2xl p-5 flex flex-col gap-2 transition-all hover:scale-[1.02]`}>
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <Icon size={16} className={c[color].split(' ').pop()} />
      </div>
      <h3 className="text-3xl font-extrabold text-white">{value}</h3>
      <p className="text-[10px] text-slate-500">{sub}</p>
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = useSelector((s: RootState) => s.auth.user);
  const isSuperAdmin = currentUser?.is_super_admin || currentUser?.email === SUPER_ADMIN_EMAIL;

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserOut[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const PAGE = 50;

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try { setStats(await api.admin.getStats()); }
    catch { toast.error('Failed to load stats.'); }
    finally { setStatsLoading(false); }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await api.admin.listUsers({ skip: page * PAGE, limit: PAGE, search: search || undefined }));
    } catch { toast.error('Failed to load users.'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => {
    const t = setTimeout(loadUsers, 300);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleToggle = async (user: AdminUserOut, field: 'is_active' | 'is_admin' | 'is_premium') => {
    if (user.is_super_admin && (field === 'is_active' || field === 'is_admin')) {
      toast.error('Super admin cannot be demoted or deactivated.'); return;
    }
    setUpdatingId(user.id);
    try {
      const updated = await api.admin.updateUser(user.id, { [field]: !user[field] });
      setUsers(p => p.map(u => u.id === updated.id ? updated : u));
      toast.success(`${user.email} updated.`);
      loadStats();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Update failed.';
      toast.error(msg);
    } finally { setUpdatingId(null); }
  };

  const handleMakeAdmin = async (user: AdminUserOut) => {
    setUpdatingId(user.id);
    try {
      const updated = await api.admin.makeAdmin(user.id);
      setUsers(p => p.map(u => u.id === updated.id ? updated : u));
      toast.success(`${user.email} is now an admin.`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Failed.';
      toast.error(msg);
    } finally { setUpdatingId(null); }
  };

  const handleRevokeAdmin = async (user: AdminUserOut) => {
    if (user.is_super_admin) { toast.error('Cannot revoke super admin privileges.'); return; }
    setUpdatingId(user.id);
    try {
      const updated = await api.admin.revokeAdmin(user.id);
      setUsers(p => p.map(u => u.id === updated.id ? updated : u));
      toast.success(`Admin revoked for ${user.email}.`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Failed.';
      toast.error(msg);
    } finally { setUpdatingId(null); }
  };

  const handleDelete = async (user: AdminUserOut) => {
    if (user.is_super_admin) { toast.error('Super admin cannot be deleted.'); return; }
    if (!window.confirm(`Permanently delete ${user.email}? This cannot be undone.`)) return;
    setDeletingId(user.id);
    try {
      await api.admin.deleteUser(user.id);
      setUsers(p => p.filter(u => u.id !== user.id));
      toast.success(`${user.email} deleted.`);
      loadStats();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Delete failed.';
      toast.error(msg);
    } finally { setDeletingId(null); }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-300 font-sans">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg border border-white/10 hover:bg-white/5 text-slate-400 transition-colors" title="Back">
              <ArrowLeft size={16} />
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <ShieldAlert className="text-white" size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-white font-bold">ADMIN PANEL</h1>
                {isSuperAdmin && (
                  <span className="text-[9px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck size={9} /> SUPER ADMIN
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">SHESH9094 Control</p>
            </div>
          </div>
          <button onClick={() => { loadStats(); loadUsers(); }} className="p-2 border border-white/10 rounded-lg hover:bg-white/5 text-slate-400 transition-colors" title="Refresh">
            <RefreshCw size={14} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Stats */}
        <section className="mb-10">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Platform Overview</h2>
          {statsLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-blue-500" size={28} /></div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard label="Total Users" value={stats?.total_users ?? 0} sub="All accounts" color="blue" icon={Users} />
              <StatCard label="Active" value={stats?.active_users ?? 0} sub="Not deactivated" color="emerald" icon={UserCheck} />
              <StatCard label="Admins" value={stats?.admin_users ?? 0} sub="Admin accounts" color="purple" icon={Shield} />
              <StatCard label="Premium" value={stats?.premium_users ?? 0} sub="Subscribers" color="amber" icon={Crown} />
              <StatCard label="New Today" value={stats?.new_today ?? 0} sub="Last 24h" color="blue" icon={TrendingUp} />
            </div>
          )}
        </section>

        {/* User Table */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">User Management</h2>
            <span className="text-xs text-slate-600">{users.length} shown</span>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden">
            {/* Search */}
            <div className="p-4 border-b border-white/5">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={13} />
                <input
                  className="w-full bg-black/50 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors"
                  placeholder="Search email or name..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(0); }}
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-500 border-b border-white/5">
                  <tr>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Joined</th>
                    <th className="px-5 py-3 font-medium text-center">Active</th>
                    <th className="px-5 py-3 font-medium text-center">Admin</th>
                    <th className="px-5 py-3 font-medium text-center">Premium</th>
                    <th className="px-5 py-3 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr><td colSpan={7} className="py-12 text-center"><Loader2 className="animate-spin text-blue-500 mx-auto" size={22} /></td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan={7} className="py-12 text-center text-slate-500 italic">No users found{search ? ` for "${search}"` : ''}.</td></tr>
                  ) : users.map(user => {
                    const isSA = user.is_super_admin;
                    const isUpdating = updatingId === user.id;
                    const isDeleting = deletingId === user.id;
                    return (
                      <tr key={user.id} className={`hover:bg-white/[0.02] transition-colors group ${isSA ? 'bg-purple-950/10' : ''}`}>
                        {/* Identity */}
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600/30 to-purple-600/30 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                              {(user.full_name || user.email).charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <p className="text-white font-medium">{user.full_name || <span className="text-slate-500 italic">No name</span>}</p>
                                {isSA && <span title="Super Admin — immutable"><Lock size={10} className="text-purple-400" /></span>}
                              </div>
                              <p className="text-[10px] text-slate-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        {/* Role badge */}
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                            isSA ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' :
                            user.is_admin ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                            user.is_premium ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                            'bg-slate-500/10 text-slate-400 border-slate-500/30'
                          }`}>
                            {isSA ? '👑 SUPER ADMIN' : user.role_clearance || 'ASPIRANT'}
                          </span>
                        </td>
                        {/* Joined */}
                        <td className="px-5 py-3 text-slate-500 font-mono text-[10px]">
                          {new Date(user.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        {/* Active toggle */}
                        <td className="px-5 py-3 text-center">
                          <button
                            onClick={() => isSA ? toast.error('Cannot deactivate super admin.') : handleToggle(user, 'is_active')}
                            disabled={isUpdating || isSA}
                            className={`px-2 py-1 rounded text-[9px] font-bold border transition-all disabled:opacity-40 ${
                              user.is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-700/50 text-slate-500 border-slate-700'
                            }`}
                          >{user.is_active ? '✓ Active' : '✗ Off'}</button>
                        </td>
                        {/* Admin toggle */}
                        <td className="px-5 py-3 text-center">
                          {isSA ? (
                            <span className="text-[9px] text-purple-400 font-bold">Permanent</span>
                          ) : user.is_admin ? (
                            <button onClick={() => handleRevokeAdmin(user)} disabled={isUpdating}
                              className="px-2 py-1 rounded text-[9px] font-bold border bg-blue-500/10 text-blue-400 border-blue-500/30 disabled:opacity-40">
                              Admin ✓
                            </button>
                          ) : (
                            <button onClick={() => handleMakeAdmin(user)} disabled={isUpdating}
                              className="px-2 py-1 rounded text-[9px] font-bold border bg-slate-700/50 text-slate-400 border-slate-700 hover:border-blue-500/40 disabled:opacity-40">
                              Make Admin
                            </button>
                          )}
                        </td>
                        {/* Premium toggle */}
                        <td className="px-5 py-3 text-center">
                          <button
                            onClick={() => handleToggle(user, 'is_premium')}
                            disabled={isUpdating}
                            className={`px-2 py-1 rounded text-[9px] font-bold border transition-all disabled:opacity-40 ${
                              user.is_premium ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-slate-700/50 text-slate-500 border-slate-700'
                            }`}
                          >{user.is_premium ? '★ Pro' : '— Free'}</button>
                        </td>
                        {/* Actions */}
                        <td className="px-5 py-3 text-center">
                          <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleToggle(user, 'is_active')} disabled={isUpdating || isDeleting || isSA}
                              title={user.is_active ? 'Deactivate' : 'Activate'}
                              className="p-1.5 rounded border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white transition-colors disabled:opacity-30">
                              {user.is_active ? <UserX size={11} /> : <UserCheck size={11} />}
                            </button>
                            <button onClick={() => handleToggle(user, 'is_premium')} disabled={isUpdating || isDeleting}
                              title={user.is_premium ? 'Remove premium' : 'Grant premium'}
                              className="p-1.5 rounded border border-white/10 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 transition-colors disabled:opacity-30">
                              <Star size={11} />
                            </button>
                            {!isSA && (
                              <button onClick={() => handleDelete(user)} disabled={isUpdating || isDeleting}
                                title="Delete permanently"
                                className="p-1.5 rounded border border-white/10 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors disabled:opacity-30">
                                {isDeleting ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                              </button>
                            )}
                            {isSA && (
                              <span title="Super admin is immutable" className="p-1.5 text-purple-500/50 cursor-not-allowed">
                                <Lock size={11} />
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-white/5 flex items-center justify-between">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 border border-white/10 rounded-lg text-xs text-slate-400 hover:bg-white/5 disabled:opacity-30 flex items-center gap-1 transition-colors">
                <ChevronLeft size={12} /> Previous
              </button>
              <span className="text-xs text-slate-600">Page {page + 1} · {users.length} of {stats?.total_users ?? '?'}</span>
              <button disabled={users.length < PAGE} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 border border-white/10 rounded-lg text-xs text-slate-400 hover:bg-white/5 disabled:opacity-30 flex items-center gap-1 transition-colors">
                Next <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </section>

        {/* Quick Links */}
        <section className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Power, label: 'Health Check', action: () => window.open('/api/health', '_blank') },
            { icon: Shield, label: 'API Docs', action: () => window.open('/api/docs', '_blank') },
            { icon: TrendingUp, label: 'Analytics', action: () => navigate('/dashboard') },
            { icon: Users, label: 'Back to App', action: () => navigate('/dashboard') },
          ].map(({ icon: Icon, label, action }) => (
            <button key={label} onClick={action}
              className="flex flex-col items-center gap-2 p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.05] hover:border-white/10 transition-all text-slate-500 hover:text-white">
              <Icon size={16} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
