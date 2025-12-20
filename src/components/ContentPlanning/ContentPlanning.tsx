// src/components/ContentPlanning/ContentPlanning.tsx
import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Calendar from './Calendar';
import EventModal from './EventModal';
import { supabase } from '../../supabaseClient';

export interface CalendarEvent {
  id: number;
  title: string;
  date: Date;
  platform: string;
  type: string;
  time: string;
  status: 'scheduled' | 'draft' | 'published';
  description?: string;
}

const ContentPlanning: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const platforms = ['all', 'Instagram', 'TikTok', 'Facebook', 'LinkedIn'];

  const normalizeEventDate = (eventData: any) => {
  if (eventData?.date instanceof Date) return eventData.date;

  if (typeof eventData?.date === 'string') {
    const time = eventData.time ?? '09:00';
    const isoString = `${eventData.date}T${time}:00`;
    const d = new Date(isoString);
    if (!isNaN(d.getTime())) return d;
  }

  // fallback ke tanggal original string jika tidak bisa di-parse, agar sidebar tetap ada
  return new Date(eventData.date || new Date().toISOString());
};


  const fetchEvents = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('content_schedule')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.error('Gagal fetch events:', error);
      return;
    }

    const normalized: CalendarEvent[] =
      data?.map((e: any) => ({
        ...e,
        date: normalizeEventDate(e),
      })) || [];

    setEvents(normalized);
    console.log('Normalized events:', normalized);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) =>
    selectedPlatform === 'all' ? true : event.platform === selectedPlatform
  );

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowEventModal(true);
  };

 const handleSaveEvent = async (eventData: any) => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return alert('Silakan login terlebih dahulu.');

  const isoDate =
    typeof eventData.date === 'string'
      ? `${eventData.date}T${eventData.time ?? '09:00'}:00`
      : eventData.date instanceof Date
      ? eventData.date.toISOString()
      : new Date().toISOString();

  const { data, error } = await supabase
  .from('content_schedule')
  .insert({
    user_id: user.id,
    title: eventData.title,
    platform: eventData.platform,
    type: eventData.type,
    date: isoDate,
    time: eventData.time,
    description: eventData.description,
    status: eventData.status,
  })
  .select(); // <--- penting agar data kembali


  if (error) {
    console.error(error);
    return alert('Gagal menyimpan jadwal.');
  }


    const saved = data[0];
    const savedDate = normalizeEventDate(saved);

    setEvents((prev) => [
      ...prev,
      {
        ...saved,
        date: savedDate,
      },
    ]);

    setShowEventModal(false);
    setSelectedDate(null);
  };

  const handleDeleteEvent = async (eventId: number) => {
    const { error } = await supabase
      .from('content_schedule')
      .delete()
      .eq('id', eventId);

    if (error) return console.error('Gagal menghapus event:', error);

    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  const formatMonthYear = (date: Date) =>
    date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  const today = new Date();
  const todayEvents = events.filter(
    (event) =>
      event.date instanceof Date &&
      event.date.getFullYear() === today.getFullYear() &&
      event.date.getMonth() === today.getMonth() &&
      event.date.getDate() === today.getDate()
  );

  const monthEvents = events.filter(
    (event) =>
      event.date instanceof Date &&
      event.date.getMonth() === currentDate.getMonth() &&
      event.date.getFullYear() === currentDate.getFullYear()
  );

  const stats = {
    total: monthEvents.length,
    draft: monthEvents.filter((e) => e.status === 'draft').length,
    scheduled: monthEvents.filter((e) => e.status === 'scheduled').length,
    published: monthEvents.filter((e) => e.status === 'published').length,
  };

  const platformDistribution = ['Instagram', 'TikTok', 'Facebook', 'LinkedIn'].map(
    (p) => ({
      platform: p,
      count: monthEvents.filter((e) => e.platform === p).length,
    })
  );

  // Konten mendatang → bandingkan hanya tanggal
const upcomingEvents = events
  .filter((e) => e.date instanceof Date)
  .filter((e) => {
    const eventDay = new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate());
    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return eventDay > todayDay; // hanya hari setelah hari ini
  })
  .sort((a, b) => a.date.getTime() - b.date.getTime());


  useEffect(() => {
    const handleResize = () => setViewMode(window.innerWidth < 768 ? 'week' : 'month');
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const formatDateToInput = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};


  return (
    <div className="min-h-screen p-6 md:p-10 bg-gray-50">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="flex items-center gap-3 text-3xl md:text-4xl font-semibold text-slate-900">
              <CalendarIcon className="h-10 w-10 text-indigo-600 drop-shadow-sm" />
              Content Planning
            </h1>
            <p className="mt-2 text-slate-500 max-w-xl">
              Atur jadwal posting konten Anda dengan kalender interaktif — tata konten lebih rapi, lebih strategis, dan terukur.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm text-slate-400">Bulan aktif</div>
              <div className="text-lg font-medium text-slate-800">{formatMonthYear(currentDate)}</div>
            </div>
            <div className="bg-white rounded-xl shadow-[0_10px_30px_rgba(15,23,42,0.06)] border border-slate-200 p-3 flex items-center gap-2">
              <button onClick={() => navigateMonth('prev')} className="p-2 rounded-md hover:bg-slate-50 transition">
                <ChevronLeft className="h-5 w-5 text-slate-600" />
              </button>
              <button onClick={() => navigateMonth('next')} className="p-2 rounded-md hover:bg-slate-50 transition">
                <ChevronRight className="h-5 w-5 text-slate-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 justify-between">
          <div className="flex gap-4 w-full md:w-auto items-center">
            <div className="relative flex-1 md:flex-none">
              <div className="absolute left-3 top-3 text-slate-400">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"></svg>
              </div>
              <input
                type="text"
                placeholder="Cari jadwal, judul, platform..."
                onChange={() => {}}
                className="w-full md:w-96 pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="pl-10 pr-8 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-indigo-400 appearance-none"
              >
                {platforms.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform === 'all' ? 'Semua Platform' : platform}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center bg-white rounded-xl p-1 border border-slate-200 shadow-sm">
              {(['month', 'week', 'day'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition ${
                    viewMode === mode
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  {mode === 'month' ? 'Bulan' : mode === 'week' ? 'Minggu' : 'Hari'}
                </button>
              ))}
            </div>
            <button
              onClick={() => handleDateClick(new Date())}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition"
            >
              <Plus className="h-5 w-5" />
              Buat Jadwal
            </button>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Calendar area */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(15,23,42,0.04)] overflow-hidden">
              <Calendar
                {...({
                  currentDate,
                  events: filteredEvents,
                  viewMode,
                  onDateClick: handleDateClick,
                  onEventDelete: handleDeleteEvent,
                } as any)}
              />
            </div>

            {/* Upcoming */}
            <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Konten Mendatang</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-slate-500 border-b">
                    <tr>
                      <th className="py-2">Judul</th>
                      <th className="py-2">Platform</th>
                      <th className="py-2">Tanggal & Waktu</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingEvents.map((ev) => (
                      <tr key={ev.id} className="border-b last:border-0">
                        <td className="py-3">{ev.title}</td>
                        <td className="py-3">{ev.platform}</td>
                        <td className="py-3">
                          {ev.date.toLocaleDateString('id-ID')} • {ev.time}
                        </td>
                        <td className="py-3 capitalize text-slate-700">{ev.status}</td>
                      </tr>
                    ))}
                    {upcomingEvents.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          Belum ada konten mendatang
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Jadwal Hari Ini</h4>
              {todayEvents.length > 0 ? (
                <ul className="space-y-2">
                  {todayEvents.map((ev) => (
                    <li key={ev.id} className="text-sm text-slate-700">
                      <span className="font-medium mr-2">{ev.time}</span> {ev.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">Tidak ada jadwal hari ini</p>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Statistik Bulan Ini</h4>
              <ul className="text-sm space-y-1 text-slate-700">
                <li>Total: <span className="font-medium">{stats.total}</span></li>
                <li>Draft: <span className="font-medium">{stats.draft}</span></li>
                <li>Terjadwal: <span className="font-medium">{stats.scheduled}</span></li>
                <li>Dipublikasi: <span className="font-medium">{stats.published}</span></li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Distribusi Platform</h4>
              <ul className="text-sm space-y-1 text-slate-700">
                {platformDistribution.map((p) => (
                  <li key={p.platform}>
                    {p.platform}: <span className="font-medium">{p.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Modal */}
        {showEventModal && (
          <EventModal
  initialDate={selectedDate ? formatDateToInput(selectedDate) : undefined}
  onSave={handleSaveEvent}
  onClose={() => {
    setShowEventModal(false);
    setSelectedDate(null);
  }}
/>

        )}
      </div>
    </div>
  );
};

export default ContentPlanning;
