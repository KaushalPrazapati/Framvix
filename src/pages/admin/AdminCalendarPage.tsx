import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import type { BookingRow } from '@/types/platform';

export function AdminCalendarPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('bookings')
      .select('*')
      .neq('status', 'CANCELLED')
      .order('event_date', { ascending: true })
      .then(({ data }) => setBookings((data as BookingRow[]) ?? []));
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();

  const groupedByDate = useMemo(() => {
    const map = new Map<string, BookingRow[]>();
    bookings.forEach((b) => {
      const list = map.get(b.event_date) ?? [];
      list.push(b);
      map.set(b.event_date, list);
    });
    return map;
  }, [bookings]);

  const conflictDates = useMemo(() => {
    const conflicts: Array<{ date: string; items: BookingRow[] }> = [];
    groupedByDate.forEach((items, date) => {
      if (items.length > 1) conflicts.push({ date, items });
    });
    return conflicts;
  }, [groupedByDate]);

  return (
    <>
      <SEO title="Booking Calendar — Admin | FRAMVIX Studio" description="Booking schedule and conflict warnings." path="/admin/calendar" />

      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Schedule</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Booking Calendar.</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="border border-hairline p-2 text-ivory hover:border-copper"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[150px] text-center text-xs uppercase tracking-editorial text-ivory">
              {cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="border border-hairline p-2 text-ivory hover:border-copper"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Conflict Warning Banner */}
        {conflictDates.length > 0 && (
          <div className="mt-6 border border-copper bg-charcoal p-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-copper">
              <AlertTriangle className="h-4 w-4" />
              <span>Date Conflict Warning ({conflictDates.length} overlapping dates)</span>
            </div>
            <ul className="mt-3 space-y-1 text-xs text-ivory">
              {conflictDates.map((c) => (
                <li key={c.date}>
                  <strong>{c.date}:</strong> {c.items.map((i) => `${i.client_name} (${i.event_type})`).join(' · ')}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Responsive Calendar Grid */}
        <div className="mt-8 grid grid-cols-7 gap-px border border-hairline bg-hairline">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="bg-charcoal py-2.5 text-center text-[10px] uppercase tracking-editorial text-copper">
              {d}
            </div>
          ))}

          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`pad-${i}`} className="min-h-[84px] bg-void/60 p-2" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayBookings = groupedByDate.get(dateKey) ?? [];
            const hasConflict = dayBookings.length > 1;

            return (
              <div
                key={dateKey}
                className={`min-h-[96px] bg-void p-2 ${hasConflict ? 'ring-1 ring-inset ring-copper' : ''}`}
              >
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>{dayNum}</span>
                  {hasConflict && <AlertTriangle className="h-3 w-3 text-copper" />}
                </div>
                <div className="mt-1.5 space-y-1">
                  {dayBookings.map((b) => (
                    <div
                      key={b.id}
                      className="truncate border-l-2 border-copper bg-charcoal px-1.5 py-0.5 text-[10px] text-ivory"
                      title={`${b.client_name} — ${b.event_type}`}
                    >
                      {b.client_name}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </AdminLayout>
    </>
  );
}
