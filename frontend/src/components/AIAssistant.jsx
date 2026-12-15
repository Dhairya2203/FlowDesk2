
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { api } from '../api.js';

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('discover');
  const [text, setText] = useState('');
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const ask = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setOut(null);

    try {
      setOut(
        await api(
          mode === 'discover' ? '/ai/discover' : '/ai/assistant',
          {
            method: 'POST',
            body: { message: text }
          }
        )
      );
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open FlowDesk assistant"
        aria-expanded={open}
        className={`btn-primary fixed bottom-5 right-5 z-[900] shadow-lg transition-all duration-200 ease-out hover:-translate-y-1 hover:scale-[1.03] hover:shadow-xl active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flow-blue focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none ${
          open
            ? 'pointer-events-none scale-90 opacity-0'
            : 'scale-100 opacity-100'
        }`}
        tabIndex={open ? -1 : 0}
      >
        <Sparkles size={16} />
        Ask AI
      </button>

      <section
        aria-label="FlowDesk assistant"
        aria-hidden={!open}
        inert={open ? undefined : ''}
        className={`glass fixed bottom-5 right-5 z-[900] w-[min(92vw,380px)] origin-bottom-right rounded-3xl bg-white p-4 shadow-xl transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open
            ? 'translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-4 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold">How can I help you today?</p>
            <p className="mt-0.5 text-xs text-navy/60">
              I can help you find the right specialty or guide you through booking.
            </p>
          </div>

          <button
            onClick={() => setOpen(false)}
            aria-label="Close assistant"
            className="rounded-full p-1 transition-all duration-200 hover:rotate-90 hover:bg-slate-100 hover:text-flow-blue active:scale-90 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-4 text-sm font-medium text-navy">
          What would you like help with?
        </p>

        <div className="mt-2 flex gap-2 text-sm">
          {[
            ['discover', 'Find a specialty'],
            ['help', 'Booking help']
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => {
                setMode(k);
                setOut(null);
              }}
              className={`rounded-full px-3 py-1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                mode === k
                  ? 'bg-flow-blue text-white'
                  : 'bg-slate-100 hover:bg-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <form onSubmit={ask} className="mt-3 space-y-2">
          <textarea
            required
            minLength={3}
            maxLength={500}
            rows={3}
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              mode === 'discover'
                ? 'Tell me what you need help with (e.g. recurring headaches)'
                : 'Ask me anything about booking an appointment'
            }
          />

          <p className="text-xs text-navy/60">
            Don't include names, phone numbers or other personal details.
          </p>

          <button
            className="btn-primary w-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.99] motion-reduce:transform-none motion-reduce:transition-none"
            disabled={busy}
          >
            {busy
              ? 'Working on it…'
              : mode === 'discover'
                ? 'Find a specialty'
                : 'Get booking help'}
          </button>
        </form>

        {err && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {err}
          </p>
        )}

        {out && (
          <div className="mt-3 text-sm">
            <p>{out.reply}</p>

            {out.specialties?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {out.specialties.map((s) => (
                  <Link
                    key={s}
                    onClick={() => setOpen(false)}
                    to={`/search?specialty=${encodeURIComponent(s)}`}
                    className="btn-ghost !py-1 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                  >
                    Find {s}
                  </Link>
                ))}
              </div>
            )}

            <p className="mt-2 text-xs text-navy/60">
              {out.disclaimer}
              {out.fallback
                ? ' (Basic mode: AI is currently unavailable.)'
                : ''}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
