
import { useEffect, useMemo, useState } from 'react';
import {
  Clock3,
  CalendarDays,
  Save,
  CheckCircle2,
  AlertCircle,
  Info,
  LoaderCircle
} from 'lucide-react';
import { api } from '../api.js';

const weekdays = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

const defaultRule = (weekday) => ({
  weekday,
  open: '09:00',
  close: '17:00',
  minutes: 30
});

export default function DoctorAvailability() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadAvailability();
  }, []);

  const loadAvailability = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api('/doctor/availability');
      const data = response?.data ?? response;

      setRules(
        (data.rules || []).map((rule) => ({
          weekday: rule.weekday,
          open: rule.open,
          close: rule.close,
          minutes: rule.minutes
        }))
      );
    } catch (err) {
      setError(err.message || 'Could not load your availability.');
    } finally {
      setLoading(false);
    }
  };

  const activeDays = useMemo(() => rules.length, [rules]);

  const updateRule = (weekday, field, value) => {
    setRules((current) =>
      current.map((rule) =>
        rule.weekday === weekday
          ? { ...rule, [field]: value }
          : rule
      )
    );

    setSuccess('');
    setError('');
  };

  const toggleDay = (weekday) => {
    setRules((current) => {
      const exists = current.some((rule) => rule.weekday === weekday);

      if (exists) {
        return current.filter((rule) => rule.weekday !== weekday);
      }

      return [...current, defaultRule(weekday)].sort(
        (a, b) => a.weekday - b.weekday
      );
    });

    setSuccess('');
    setError('');
  };

  const saveAvailability = async () => {
    setError('');
    setSuccess('');

    for (const rule of rules) {
      if (rule.open >= rule.close) {
        setError(
          `${weekdays[rule.weekday]}: closing time must be later than opening time.`
        );
        return;
      }
    }

    try {
      setSaving(true);

      await api('/doctor/availability', {
        method: 'PUT',
        body: { rules }
      });

      setSuccess('Your availability has been updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not save your availability.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={28} />
        <span className="ml-3 text-slate-500 text-sm">
          Loading your availability...
        </span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-7">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-blue-600 mb-2">
            <Clock3 size={18} />
            <span className="text-sm font-semibold tracking-wide">
              SCHEDULE MANAGEMENT
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Availability
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your weekly working hours and consultation slots.
          </p>
        </div>

        <button
          onClick={saveAvailability}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {saving ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {saving ? 'Saving...' : 'Save Schedule'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 font-medium">Active Days</p>
            <CalendarDays className="text-blue-600" size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-3">
            {activeDays}
            <span className="text-base font-medium text-slate-400"> / 7</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Days available for appointments</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 font-medium">Inactive Days</p>
            <Clock3 className="text-slate-400" size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-3">
            {7 - activeDays}
          </p>
          <p className="text-xs text-slate-400 mt-1">Days unavailable for appointments</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 font-medium">Schedule Status</p>
            <CheckCircle2 className="text-emerald-500" size={20} />
          </div>
          <p className="text-xl font-bold text-slate-800 mt-4">
            {activeDays > 0 ? 'Configured' : 'Not configured'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Based on your current schedule</p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700">
          <AlertCircle size={19} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700">
          <CheckCircle2 size={19} className="shrink-0 mt-0.5" />
          <p className="text-sm">{success}</p>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">
            Weekly Schedule
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Enable the days you work and configure your consultation hours.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {weekdays.map((day, weekday) => {
            const rule = rules.find((item) => item.weekday === weekday);

            return (
              <div
                key={weekday}
                className={`p-5 sm:px-6 transition-colors duration-200 ${
                  rule ? 'bg-white' : 'bg-slate-50/60'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                  <div className="flex items-center justify-between lg:w-52 shrink-0">
                    <div>
                      <p className="font-semibold text-slate-800">{day}</p>
                      <p className={`text-xs mt-1 ${
                        rule ? 'text-emerald-600' : 'text-slate-400'
                      }`}>
                        {rule ? 'Available' : 'Unavailable'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleDay(weekday)}
                      aria-label={`${rule ? 'Disable' : 'Enable'} ${day}`}
                      aria-pressed={Boolean(rule)}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                        rule ? 'bg-blue-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                          rule ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {rule ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-2">
                          Opening Time
                        </label>
                        <input
                          type="time"
                          value={rule.open}
                          onChange={(e) =>
                            updateRule(weekday, 'open', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-2">
                          Closing Time
                        </label>
                        <input
                          type="time"
                          value={rule.close}
                          onChange={(e) =>
                            updateRule(weekday, 'close', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-2">
                          Slot Duration
                        </label>
                        <select
                          value={rule.minutes}
                          onChange={(e) =>
                            updateRule(weekday, 'minutes', Number(e.target.value))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                        >
                          {[10, 15, 20, 30, 45, 60, 90, 120].map((minutes) => (
                            <option key={minutes} value={minutes}>
                              {minutes} minutes
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 text-sm text-slate-400">
                      Turn on this day to configure your working hours.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-5 sm:px-6 bg-slate-50/70 border-t border-slate-100 flex items-start gap-3">
          <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Saving your schedule regenerates future available appointment slots.
            Existing booked appointments are not intended to be replaced by this change.
          </p>
        </div>
      </div>
    </div>
  );
}
