import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Linkedin, Users } from 'lucide-react';
import { teamIntro, teamMembers, teamName } from '../info.js';
import BuiltWithTypewriter from '../components/BuiltWithTypewriter.jsx';

const PAGES = {
  about: ['About FlowDesk', 'FlowDesk is a healthcare discovery and workflow platform: patients find doctors and book visits, and clinics manage doctors, schedules and appointments in one place. This is a hackathon prototype and every doctor, clinic and review shown is fictional demonstration data.'],
  support: ['Patient support', 'To book: search for a doctor, open their profile, choose Book appointment, pick a date and time, and confirm. You can book as a guest or create an account to reschedule and cancel. For urgent medical problems contact local emergency services; FlowDesk is not for emergencies.'],
  privacy: ['Privacy policy', 'Prototype notice: this demo stores the details you enter (name, email, phone, appointments) in its database. AI features, when enabled, send only your typed question with emails and phone numbers removed to the AI provider. This text is a placeholder and has not been reviewed by a lawyer; FlowDesk makes no claim of compliance with any healthcare regulation.'],
  terms: ['Terms and conditions', 'Prototype notice: FlowDesk is a demonstration. Demo doctors are not real. AI responses are informational only and are not medical advice. Replace this placeholder with reviewed terms before real use.'],
};

function ContactPage() {
  return (
    <div className="sky min-h-[70vh]">
      <section className="px-4 pb-14 pt-14 text-center sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/65 px-4 py-2 text-sm font-bold text-flow-blue shadow-sm backdrop-blur">
            <Users size={16} /> Meet {teamName}
          </div>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Built with <BuiltWithTypewriter />
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-navy/70 sm:text-lg">
            {teamIntro}
          </p>
        </div>
      </section>

      <section className="mx-auto -mt-5 max-w-5xl px-4 pb-16 sm:pb-20">
        <div className="grid gap-4 sm:grid-cols-2">
          {teamMembers.map((member, index) => (
            <article
              key={member.id}
              className="group rounded-3xl border border-navy/10 bg-white p-5 shadow-[0_8px_30px_rgba(11,37,69,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-flow-blue/30 hover:shadow-[0_16px_36px_rgba(47,107,255,0.11)] sm:p-6"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-flow-cyan/15 to-flow-blue/15 text-lg font-extrabold text-flow-blue ring-1 ring-flow-blue/10 transition-transform duration-300 group-hover:rotate-[-4deg] group-hover:scale-105">
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-flow-blue/80">
                    Fab4 · 0{index + 1}
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-navy">
                    {member.name}
                  </h2>
                </div>
              </div>

              <div className="mt-6 border-t border-navy/10 pt-4">
                <a
                  className="fab4-link group/link inline-flex items-center gap-2 rounded-full bg-[#0A66C2] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#0A66C2]/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flow-blue"
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Connect with ${member.name} on LinkedIn (opens in a new tab)`}
                >
                  <Linkedin size={16} />
                  Connect on LinkedIn
                  <ArrowUpRight className="ml-0.5 transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1" size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-3xl border border-flow-blue/10 bg-sky-50/80 px-6 py-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-bold text-navy">Built by {teamName}</p>
            <p className="mt-1 text-sm text-navy/65">Thanks for stopping by and getting to know our team.</p>
          </div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-flow-blue transition-colors hover:text-navy">
            Back to FlowDesk <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function Info() {
  const { slug } = useParams();
  if (slug === 'contact') return <ContactPage />;

  const page = PAGES[slug];
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-3xl font-extrabold">{page ? page[0] : 'Page not found'}</h1>
      <p className="mt-4 text-navy/80">{page ? page[1] : 'That page does not exist.'}</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}
