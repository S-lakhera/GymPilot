import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  TrendingUp,
  UserCheck,
  AlertTriangle,
  Search,
  Filter,
  Calendar,
  Edit2,
  Trash2,
  LogOut,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useAttendance } from '../../hooks/useAttendance.js';
import { attendanceApi } from '../../api/attendanceApi.js';
import {
  formatDate,
  formatDateTime,
  formatTime,
  formatDuration,
  getLocalDateStringIST,
} from '../../utils/formatters.js';

export function AdminAttendancePage() {
  // Filter and pagination states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('today'); // 'today' | 'yesterday' | '7days' | 'all'
  const [page, setPage] = useState(1);

  // Compute effective query dates in Indian Standard Time (Asia/Kolkata)
  const now = new Date();
  const todayIso = getLocalDateStringIST(now);
  const yesterdayDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayIso = getLocalDateStringIST(yesterdayDate);
  const sevenDaysAgoDate = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
  const sevenDaysAgoIso = getLocalDateStringIST(sevenDaysAgoDate);

  let queryDate = null;
  let queryStartDate = null;
  let queryEndDate = null;

  if (dateFilter === 'today') {
    queryDate = todayIso;
  } else if (dateFilter === 'yesterday') {
    queryDate = yesterdayIso;
  } else if (dateFilter === '7days') {
    queryStartDate = sevenDaysAgoIso;
    queryEndDate = todayIso;
  }

  const {
    data,
    stats,
    trend,
    currentlyInGym,
    logs,
    pagination,
    isLoading,
    isMutating,
    error,
    refresh,
    checkIn,
    checkOut,
    updateRecord,
    deleteRecord,
  } = useAttendance({
    date: queryDate,
    startDate: queryStartDate,
    endDate: queryEndDate,
    search: searchTerm,
    status: statusFilter,
    page,
    limit: 15,
  });

  // Quick check-in desk states
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [memberSuggestions, setMemberSuggestions] = useState([]);
  const [isSearchingMembers, setIsSearchingMembers] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  // Soft Pass Validation Modal state
  const [softPassModal, setSoftPassModal] = useState({
    isOpen: false,
    member: null,
    overrideNote: '',
  });

  // Edit record modal state
  const [editModal, setEditModal] = useState({
    isOpen: false,
    record: null,
    checkInTime: '',
    checkOutTime: '',
    notes: '',
  });

  // Delete confirmation modal state
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    record: null,
  });

  // Debounced member search for check-in desk
  useEffect(() => {
    if (!searchMemberQuery.trim()) {
      setMemberSuggestions([]);
      setIsSearchingMembers(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingMembers(true);
      try {
        const results = await attendanceApi.searchMembers(searchMemberQuery);
        setMemberSuggestions(results);
        setShowSuggestions(true);
      } catch (err) {
        console.error('Failed to search members:', err);
      } finally {
        setIsSearchingMembers(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchMemberQuery]);

  // Click outside listener to dismiss suggestions
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Mark Present initiation
  const handleInitiateCheckIn = async (member) => {
    setShowSuggestions(false);

    // If member already in gym, alert
    if (member.isCurrentlyInGym) {
      return;
    }

    // Try check-in
    const result = await checkIn({
      memberId: member.id,
      overrideConfirmed: false,
    });

    // If soft override is required
    if (result.requiresOverride) {
      setSoftPassModal({
        isOpen: true,
        member,
        overrideNote: '',
      });
    } else if (result.success) {
      setSearchMemberQuery('');
    }
  };

  // Confirm soft override check-in
  const handleConfirmSoftOverride = async () => {
    if (!softPassModal.member) return;

    const result = await checkIn({
      memberId: softPassModal.member.id,
      overrideConfirmed: true,
      overrideNote: softPassModal.overrideNote.trim() || 'Front-desk administrative override',
    });

    if (result.success) {
      setSoftPassModal({ isOpen: false, member: null, overrideNote: '' });
      setSearchMemberQuery('');
    }
  };

  // Open edit modal
  const handleOpenEdit = (rec) => {
    // Format into datetime-local format YYYY-MM-DDTHH:mm
    const toInputVal = (dStr) => {
      if (!dStr) return '';
      const d = new Date(dStr);
      if (isNaN(d.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    setEditModal({
      isOpen: true,
      record: rec,
      checkInTime: toInputVal(rec.check_in_time),
      checkOutTime: toInputVal(rec.check_out_time),
      notes: rec.notes || '',
    });
  };

  // Submit edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editModal.record) return;

    const toInputVal = (dStr) => {
      if (!dStr) return '';
      const d = new Date(dStr);
      if (isNaN(d.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const origIn = toInputVal(editModal.record.check_in_time);
    const origOut = toInputVal(editModal.record.check_out_time);

    const payload = {
      notes: editModal.notes,
    };
    if (editModal.checkInTime !== origIn) {
      payload.checkInTime = editModal.checkInTime || undefined;
    }
    if (editModal.checkOutTime !== origOut) {
      payload.checkOutTime = editModal.checkOutTime || null;
    }

    const res = await updateRecord(editModal.record.id, payload);
    if (res?.success) {
      setEditModal({ isOpen: false, record: null, checkInTime: '', checkOutTime: '', notes: '' });
    }
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!deleteModal.record) return;
    await deleteRecord(deleteModal.record.id);
    setDeleteModal({ isOpen: false, record: null });
  };

  if (error && !data) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 rounded-2xl bg-[#141416] border border-rose-500/30 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-[#F4F4F5]">Failed to Load Attendance Overview</h2>
        <p className="text-xs text-[#8A8D93] max-w-md mx-auto">
          {error}
        </p>
        <button
          type="button"
          onClick={() => refresh()}
          className="rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs py-2 px-5 inline-flex items-center gap-1.5 transition-colors shadow-lg shadow-[#C8102E]/25"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {error && data && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Attendance overview could not be refreshed. Displaying cached records.
          </span>
          <button
            type="button"
            onClick={() => refresh()}
            className="font-semibold underline hover:text-amber-300 ml-3"
          >
            Retry
          </button>
        </div>
      )}
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display uppercase text-[#F4F4F5] tracking-[0.025em]">
              Attendance & Check-In Desk
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Desk
            </span>
          </div>
          <p className="text-[#8A8D93] text-xs sm:text-sm mt-1">
            Real-time floor occupancy, rapid member check-in, and daily attendance logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refresh()}
          disabled={isLoading || isMutating}
          className="px-3.5 py-2 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#27272A] hover:border-[#C8102E]/40 transition-colors self-start sm:self-auto disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* 4 Core Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Currently In Gym */}
        <div className="p-5 rounded-2xl bg-[#141416] border border-[#27272A] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[#8A8D93] text-xs font-medium uppercase tracking-wider">
              Currently in Gym
            </span>
            <div className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <span className="absolute w-3 h-3 rounded-full bg-emerald-400/30 animate-ping" />
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold font-display text-[#F4F4F5] tracking-[0.025em]">
              {stats.currentlyInGym}
            </div>
            <p className="text-xs text-emerald-400/90 font-medium mt-1 flex items-center gap-1">
              Active training sessions right now
            </p>
          </div>
        </div>

        {/* Card 2: Total Visits Today */}
        <div className="p-5 rounded-2xl bg-[#141416] border border-[#27272A] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[#8A8D93] text-xs font-medium uppercase tracking-wider">
              Total Visits Today
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#C8102E]/15 border border-[#C8102E]/30 text-[#E01536] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold font-display text-[#F4F4F5] tracking-[0.025em]">
              {stats.totalVisitsToday}
            </div>
            <p className="text-xs text-[#8A8D93] mt-1">
              Total member check-ins recorded
            </p>
          </div>
        </div>

        {/* Card 3: Completed Visits Today */}
        <div className="p-5 rounded-2xl bg-[#141416] border border-[#27272A] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[#8A8D93] text-xs font-medium uppercase tracking-wider">
              Completed Visits
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-[#E01536]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold font-display text-[#F4F4F5] tracking-[0.025em]">
              {stats.completedVisitsToday}
            </div>
            <p className="text-xs text-[#8A8D93] mt-1">
              Sessions checked out with duration
            </p>
          </div>
        </div>

        {/* Card 4: 7-Day Trend Chart */}
        <div className="p-4 rounded-2xl bg-[#141416] border border-[#27272A] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[#8A8D93] text-xs font-medium uppercase tracking-wider">
              7-Day Trend
            </span>
            <TrendingUp className="w-4 h-4 text-[#E01536]" />
          </div>
          <div className="h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
                <Tooltip
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-[#141416] border border-[#27272A] px-2 py-1 rounded text-[11px] text-[#F4F4F5] shadow-lg">
                          <p className="font-semibold">{payload[0].payload.day}</p>
                          <p className="text-[#E01536]">{payload[0].value} visits</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" fill="#C8102E" radius={[3, 3, 0, 0]} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8A8D93' }} axisLine={false} tickLine={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Check-In Desk Bar */}
      <div className="p-5 rounded-2xl bg-[#141416] border border-[#27272A] shadow-sm">
        <div className="max-w-2xl">
          <h2 className="text-base font-bold text-[#F4F4F5] flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#E01536]" />
            Quick Member Check-In Desk
          </h2>
          <p className="text-xs text-[#8A8D93] mt-1">
            Search any registered member by name, email, or phone to mark them present instantly.
          </p>

          <div ref={searchContainerRef} className="relative mt-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8D93]" />
              <input
                type="text"
                value={searchMemberQuery}
                onChange={(e) => setSearchMemberQuery(e.target.value)}
                onFocus={() => {
                  if (memberSuggestions.length > 0) setShowSuggestions(true);
                }}
                placeholder="Type member name, email or phone (e.g. Rahul, Priya)..."
                className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] placeholder:text-[#8A8D93]/70 text-sm focus:outline-none focus:border-[#C8102E] transition-colors"
              />
              {searchMemberQuery && (
                <button
                  type="button"
                  onClick={() => setSearchMemberQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8D93] hover:text-[#F4F4F5]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#141416] border border-[#27272A] rounded-xl shadow-2xl overflow-hidden z-30 max-h-72 overflow-y-auto">
                {isSearchingMembers ? (
                  <div className="p-4 text-center text-xs text-[#8A8D93] flex items-center justify-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
                    Searching members...
                  </div>
                ) : memberSuggestions.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#8A8D93]">
                    No active members matching &quot;{searchMemberQuery}&quot;
                  </div>
                ) : (
                  <div className="divide-y divide-[#27272A]">
                    {memberSuggestions.map((m) => (
                      <div
                        key={m.id}
                        className="p-3.5 flex items-center justify-between hover:bg-[#1E1E22] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#C8102E]/15 border border-[#C8102E]/30 text-[#E01536] font-bold text-xs flex items-center justify-center">
                            {m.firstName?.[0] || 'M'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#F4F4F5]">
                                {m.name}
                              </span>
                              {m.hasActivePass ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                  {m.activePlanName}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center gap-1">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  No Active Pass
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#8A8D93] mt-0.5">
                              {m.email} {m.phone ? `• ${m.phone}` : ''}
                            </p>
                          </div>
                        </div>

                        <div>
                          {m.isCurrentlyInGym ? (
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-semibold inline-flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              In Gym
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleInitiateCheckIn(m)}
                              disabled={isMutating}
                              className="px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white text-xs font-semibold transition-colors shadow-sm disabled:opacity-60 inline-flex items-center gap-1"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Mark Present
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Currently in Gym Live Roster */}
      <div className="bg-[#141416] border border-[#27272A] rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#27272A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-[#F4F4F5]">
              Currently on the Gym Floor
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
              {currentlyInGym.length} Active
            </span>
          </div>
          <span className="text-xs text-[#8A8D93] hidden sm:inline">
            Click &quot;Check Out&quot; when member leaves
          </span>
        </div>

        {currentlyInGym.length === 0 ? (
          <div className="p-8 text-center text-[#8A8D93]">
            <Clock className="w-8 h-8 text-[#8A8D93]/40 mx-auto mb-2" />
            <p className="text-sm font-medium text-[#F4F4F5]">No members currently checked in.</p>
            <p className="text-xs text-[#8A8D93] mt-1">
              Use the check-in search desk above to record new member entries.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1E1E22] text-[#8A8D93] border-b border-[#27272A] uppercase font-medium text-[11px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Check-In Time</th>
                  <th className="py-3 px-4">Elapsed</th>
                  <th className="py-3 px-4">Pass Status</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {currentlyInGym.map((item) => (
                  <tr key={item.id} className="hover:bg-[#1E1E22]/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#F4F4F5] text-sm">
                        {item.member_first_name} {item.member_last_name}
                      </div>
                      <div className="text-[#8A8D93] text-[11px]">{item.member_email}</div>
                    </td>
                    <td className="py-3 px-4 text-[#F4F4F5] font-mono">
                      {formatTime(item.check_in_time)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-mono text-emerald-400 font-medium">
                        <Clock className="w-3 h-3 text-emerald-400" />
                        {formatDuration(item.elapsed_minutes || 0)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {item.pass_status_at_checkin === 'ACTIVE_PASS' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {item.plan_name || 'Active Pass'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20" title={item.override_note}>
                          Override ({item.pass_status_at_checkin === 'EXPIRED_PASS' ? 'Expired' : 'No Pass'})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#8A8D93] max-w-xs truncate" title={item.notes || ''}>
                      {item.notes || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => checkOut(item.id)}
                        disabled={isMutating}
                        className="px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs transition-colors inline-flex items-center gap-1 disabled:opacity-60"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Check Out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance History & Logs Table */}
      <div className="bg-[#141416] border border-[#27272A] rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#27272A] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#F4F4F5]">
                Attendance History & Logs
              </h2>
              <p className="text-xs text-[#8A8D93] mt-0.5">
                Complete historical audit of gym visits, duration, and staff entries.
              </p>
            </div>

            {/* Date filter pills */}
            <div className="flex items-center gap-1.5 bg-[#1E1E22] p-1 rounded-xl border border-[#27272A] self-start sm:self-auto">
              {[
                { id: 'today', label: 'Today' },
                { id: 'yesterday', label: 'Yesterday' },
                { id: '7days', label: 'Past 7 Days' },
                { id: 'all', label: 'All Records' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setDateFilter(pill.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    dateFilter === pill.id
                      ? 'bg-[#C8102E] text-white shadow-sm'
                      : 'text-[#8A8D93] hover:text-[#F4F4F5]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Status Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8A8D93]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter logs by member name or email..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#F4F4F5] placeholder:text-[#8A8D93]/70 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#8A8D93]" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#F4F4F5] focus:outline-none focus:border-[#C8102E]"
              >
                <option value="">All Statuses</option>
                <option value="CHECKED_IN">Checked In (Active)</option>
                <option value="CHECKED_OUT">Checked Out (Completed)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Logs Table */}
        {logs.length === 0 ? (
          <div className="p-8 text-center text-[#8A8D93]">
            <Calendar className="w-8 h-8 text-[#8A8D93]/40 mx-auto mb-2" />
            <p className="text-sm font-medium text-[#F4F4F5]">No attendance records found.</p>
            <p className="text-xs text-[#8A8D93] mt-1">
              Try adjusting your date or search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1E1E22] text-[#8A8D93] border-b border-[#27272A] uppercase font-medium text-[11px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Date & In</th>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Check-Out</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Pass / Plan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Recorded By</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#1E1E22]/60 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-[#F4F4F5]">
                        {formatDate(log.check_in_time)}
                      </div>
                      <div className="text-[#8A8D93] font-mono text-[11px]">
                        {formatTime(log.check_in_time)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#F4F4F5]">
                        {log.member_first_name} {log.member_last_name}
                      </div>
                      <div className="text-[#8A8D93] text-[11px]">{log.member_email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#8A8D93]">
                      {log.check_out_time ? formatTime(log.check_out_time) : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {log.duration_minutes ? (
                        <span className="text-emerald-400 font-medium">
                          {formatDuration(log.duration_minutes)}
                        </span>
                      ) : (
                        <span className="text-[#8A8D93]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {log.pass_status_at_checkin === 'ACTIVE_PASS' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {log.plan_name || 'Active Pass'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20" title={log.override_note || ''}>
                          Override
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {log.status === 'CHECKED_IN' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-emerald-400" />
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#1E1E22] border border-[#27272A] text-[#A1A1AA]">
                          Completed
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#8A8D93]">
                      {log.recorded_by_first_name} {log.recorded_by_last_name}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(log)}
                          className="p-1 rounded text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] transition-colors"
                          title="Edit record"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteModal({ isOpen: true, record: log })}
                          className="p-1 rounded text-[#8A8D93] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-[#27272A] flex items-center justify-between text-xs text-[#8A8D93]">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1}
                className="p-1.5 rounded-lg border border-[#27272A] bg-[#1E1E22] text-[#A1A1AA] hover:text-[#F4F4F5] disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages}
                className="p-1.5 rounded-lg border border-[#27272A] bg-[#1E1E22] text-[#A1A1AA] hover:text-[#F4F4F5] disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* Soft Pass Validation Alert Modal */}
      {/* ========================================================================= */}
      {softPassModal.isOpen && softPassModal.member && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#F4F4F5]">
                  Active Membership Pass Required
                </h3>
                <p className="text-xs text-[#8A8D93] mt-1 leading-relaxed">
                  <span className="font-semibold text-[#F4F4F5]">
                    {softPassModal.member.name}
                  </span>{' '}
                  does not hold an active membership pass. To admit this member, confirm an administrative check-in override.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8A8D93] mb-1">
                Override Reason / Front-Desk Note
              </label>
              <textarea
                value={softPassModal.overrideNote}
                onChange={(e) =>
                  setSoftPassModal((prev) => ({ ...prev, overrideNote: e.target.value }))
                }
                placeholder="e.g. Single-day trial pass granted, Payment pending, Manager approved..."
                rows={3}
                className="w-full p-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#F4F4F5] placeholder:text-[#8A8D93]/60 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSoftPassModal({ isOpen: false, member: null, overrideNote: '' })}
                disabled={isMutating}
                className="px-4 py-2 rounded-lg border border-[#27272A] bg-[#1E1E22] text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSoftOverride}
                disabled={isMutating}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition-colors disabled:opacity-60 shadow-sm"
              >
                {isMutating ? 'Confirming...' : 'Confirm & Mark Present'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* Edit Attendance Record Modal */}
      {/* ========================================================================= */}
      {editModal.isOpen && editModal.record && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <form
            onSubmit={handleSaveEdit}
            className="bg-[#141416] border border-[#27272A] rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#F4F4F5] flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-[#E01536]" />
                Edit Attendance Record
              </h3>
              <button
                type="button"
                onClick={() => setEditModal({ isOpen: false, record: null, checkInTime: '', checkOutTime: '', notes: '' })}
                className="text-[#8A8D93] hover:text-[#F4F4F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#8A8D93]">
              Member: <span className="font-semibold text-[#F4F4F5]">{editModal.record.member_first_name} {editModal.record.member_last_name}</span>
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#8A8D93] mb-1">
                  Check-In Time
                </label>
                <input
                  type="datetime-local"
                  value={editModal.checkInTime}
                  onChange={(e) => setEditModal((p) => ({ ...p, checkInTime: e.target.value }))}
                  required
                  className="w-full p-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#F4F4F5] focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8A8D93] mb-1">
                  Check-Out Time (Leave empty if still in gym)
                </label>
                <input
                  type="datetime-local"
                  value={editModal.checkOutTime}
                  onChange={(e) => setEditModal((p) => ({ ...p, checkOutTime: e.target.value }))}
                  className="w-full p-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#F4F4F5] focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8A8D93] mb-1">
                  Notes
                </label>
                <textarea
                  value={editModal.notes}
                  onChange={(e) => setEditModal((p) => ({ ...p, notes: e.target.value }))}
                  rows={2}
                  className="w-full p-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#F4F4F5] focus:outline-none focus:border-[#C8102E]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModal({ isOpen: false, record: null, checkInTime: '', checkOutTime: '', notes: '' })}
                className="px-4 py-2 rounded-lg border border-[#27272A] bg-[#1E1E22] text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isMutating}
                className="px-4 py-2 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {isMutating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* Delete Confirmation Modal */}
      {/* ========================================================================= */}
      {deleteModal.isOpen && deleteModal.record && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#F4F4F5]">
                Delete Attendance Record
              </h3>
              <p className="text-xs text-[#8A8D93] mt-1 leading-relaxed">
                Are you sure you want to permanently delete this attendance entry for{' '}
                <span className="font-semibold text-[#F4F4F5]">
                  {deleteModal.record.member_first_name} {deleteModal.record.member_last_name}
                </span>{' '}
                on {formatDate(deleteModal.record.check_in_time)}?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, record: null })}
                className="px-4 py-2 rounded-lg border border-[#27272A] bg-[#1E1E22] text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isMutating}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {isMutating ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminAttendancePage;
