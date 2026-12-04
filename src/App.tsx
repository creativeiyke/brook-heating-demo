import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import type { ReactNode } from 'react'
import { Ctx, init, reducer, useDemo, clashes } from './store'
import type { JobStatus, JobType, QuoteLine, Slot } from './data'
import { STATUS_LABEL, JOB_TYPES, fmtDate, fmtDay, money, lineTotal, today, workdays, addDays } from './data'
import { LayoutDashboard, Briefcase, CalendarDays, FileText, PoundSterling, Users, ShieldCheck, BellRing, Tags, RotateCcw, ArrowUpRight, MoreHorizontal, Plus, CalendarCheck, Inbox, Receipt, AlertTriangle, ChevronRight, Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type View = 'today' | 'jobs' | 'schedule' | 'quotes' | 'money' | 'customers' | 'certificates' | 'reminders' | 'prices'
const NAV: { id: View; label: string; short: string; icon: LucideIcon }[] = [
  { id: 'today', label: 'Today', short: 'Today', icon: LayoutDashboard }, { id: 'jobs', label: 'Jobs', short: 'Jobs', icon: Briefcase }, { id: 'schedule', label: 'Schedule', short: 'Schedule', icon: CalendarDays },
  { id: 'quotes', label: 'Quotes', short: 'Quotes', icon: FileText }, { id: 'money', label: 'Invoices and bills', short: 'Money', icon: PoundSterling }, { id: 'customers', label: 'Customers', short: 'Customers', icon: Users },
  { id: 'certificates', label: 'Certificates', short: 'Certificates', icon: ShieldCheck }, { id: 'reminders', label: 'Service reminders', short: 'Reminders', icon: BellRing }, { id: 'prices', label: 'Price list', short: 'Prices', icon: Tags },
]
const TABS: View[] = ['today', 'jobs', 'schedule', 'money']
const ARTICLE = 'https://creativeiyke.com/journal/the-business-that-ran-on-one-persons-memory'

export default function App() {
  const [s, d] = useReducer(reducer, undefined, init)
  const [view, setView] = useState<View>(() => (location.hash.slice(1) as View) || 'today')
  const [openJob, setOpenJob] = useState<string | null>(null)
  const [bookJob, setBookJob] = useState<string | null>(null)
  const [openCustomer, setOpenCustomer] = useState<string | null>(null)
  const [more, setMore] = useState(false)
  useEffect(() => { history.replaceState(null, '', '#' + view); window.scrollTo(0, 0) }, [view])
  useEffect(() => { if (!s.toast) return; const t = setTimeout(() => d({ type: 'toast' }), 4200); return () => clearTimeout(t) }, [s.toast])
  const ui = { setView, setOpenJob, setBookJob, setOpenCustomer }
  return (
    <Ctx.Provider value={{ s, d }}>
      <UI.Provider value={ui}>
        <div className="demo-bar" role="note">
          <span className="demo-tag"><i />Live demo</span>
          <span className="demo-text"><span className="long">Recreated from operations software I&rsquo;ve built for clients under NDA. The business name, people and data are changed, but the way it works is real.</span><span className="short">Recreated from client work under NDA. Names and data changed.</span></span>
          <span className="demo-actions">
            <button className="demo-link" onClick={() => { d({ type: 'reset' }); setView('today') }}><RotateCcw size={14} aria-hidden="true" />Reset</button>
            <a className="demo-link" href={ARTICLE}>Read the story<ArrowUpRight size={14} aria-hidden="true" /></a>
          </span>
        </div>
        <div className="shell">
          <aside className="side">
            <div className="brand"><Logo /><div><div className="brand-name">Brook Heating</div><div className="brand-sub">Heating and plumbing</div></div></div>
            <nav aria-label="Main" className="side-nav">
              <span className="nav-label">Workspace</span>
              {NAV.slice(0, 5).map(n => <NavBtn key={n.id} n={n} active={view === n.id} onClick={() => setView(n.id)} />)}
              <span className="nav-label">Records</span>
              {NAV.slice(5).map(n => <NavBtn key={n.id} n={n} active={view === n.id} onClick={() => setView(n.id)} />)}
            </nav>
            <div className="side-foot"><Avatar name="Office" tone="#0f2a43" /><div><div className="t">Office</div><div className="m">Brook Heating</div></div></div>
            <div className="side-credit">Designed and built by <a href="https://creativeiyke.com/services/web-app-development">CreativeIyke</a></div>
          </aside>
          <div className="mobile-top"><Logo /><div className="grow"><div className="brand-name">Brook Heating</div></div><Avatar name="Office" tone="#0f2a43" /></div>
          <main className="main" id="main">
            {view === 'today' && <Today />}
            {view === 'jobs' && <Jobs />}
            {view === 'schedule' && <Schedule />}
            {view === 'quotes' && <Quotes />}
            {view === 'money' && <Money />}
            {view === 'customers' && <Customers />}
            {view === 'certificates' && <Certificates />}
            {view === 'reminders' && <Reminders />}
            {view === 'prices' && <Prices />}
            <p className="credit-foot">Designed and built by <a href="https://creativeiyke.com/services/web-app-development">CreativeIyke</a></p>
          </main>
          <nav className="tabbar" aria-label="Main">
            {TABS.map(id => { const n = NAV.find(x => x.id === id)!; const I = n.icon; return <button key={id} className={'tab' + (view === id && !more ? ' on' : '')} aria-current={view === id ? 'page' : undefined} onClick={() => { setMore(false); setView(id) }}><span className="tab-ic"><I size={21} strokeWidth={1.7} aria-hidden="true" /><Badge view={id} /></span>{n.short}</button> })}
            <button className={'tab' + (!TABS.includes(view) || more ? ' on' : '')} aria-expanded={more} onClick={() => setMore(m => !m)}><span className="tab-ic"><MoreHorizontal size={21} strokeWidth={1.7} aria-hidden="true" /><Badge view="reminders" /></span>More</button>
          </nav>
          {more && <div className="sheet-wrap" onClick={() => setMore(false)}><div className="sheet" onClick={e => e.stopPropagation()}>{NAV.filter(n => !TABS.includes(n.id)).map(n => { const I = n.icon; return <button key={n.id} className={'sheet-item' + (view === n.id ? ' on' : '')} onClick={() => { setView(n.id); setMore(false) }}><span className="ic"><I size={20} strokeWidth={1.7} aria-hidden="true" /></span>{n.label}<Badge view={n.id} /><ChevronRight size={18} className="chev" aria-hidden="true" /></button> })}</div></div>}
        </div>
        {openJob && <JobPanel id={openJob} onClose={() => setOpenJob(null)} />}
        {bookJob && <BookPanel id={bookJob} onClose={() => setBookJob(null)} />}
        {openCustomer && <CustomerPanel id={openCustomer} onClose={() => setOpenCustomer(null)} />}
        <div className="toast-wrap" aria-live="polite">{s.toast && <div className="toast">{s.toast}</div>}</div>
      </UI.Provider>
    </Ctx.Provider>
  )
}

// ---------- shared ----------
const UI = createContext<{ setView: (v: View) => void; setOpenJob: (id: string | null) => void; setBookJob: (id: string | null) => void; setOpenCustomer: (id: string | null) => void } | null>(null)
const useUI = () => useContext(UI)!

function Logo() {
  return <svg className="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f28c38" /><path d="M32 12c-8 10-14 17-14 25a14 14 0 0 0 28 0c0-8-6-15-14-25z" fill="#0f2a43" /><path d="M32 30c-3.5 4.5-6 7.7-6 11a6 6 0 0 0 12 0c0-3.3-2.5-6.5-6-11z" fill="#ffd9a8" /></svg>
}
function NavBtn({ n, active, onClick }: { n: typeof NAV[number]; active: boolean; onClick: () => void }) {
  const I = n.icon
  return <button className={'nav-item' + (active ? ' active' : '')} aria-current={active ? 'page' : undefined} onClick={onClick}><I size={19} strokeWidth={1.7} aria-hidden="true" /><span className="grow">{n.label}</span><Badge view={n.id} /></button>
}
function Avatar({ name, tone, size }: { name: string; tone?: string; size?: number }) {
  const ini = name.replace(/^The /, '').split(/\s+/).filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('')
  return <span className="av" style={{ background: tone ?? '#e6ebf1', color: tone ? '#fff' : '#3c4a59', width: size, height: size }} aria-hidden="true">{ini || name[0]}</span>
}
function Badge({ view }: { view: View }) {
  const { s } = useDemo()
  let n = 0
  if (view === 'jobs') n = s.jobs.filter(j => j.status === 'new').length
  if (view === 'money') n = s.invoices.filter(i => i.status === 'unpaid' && i.due < today()).length + s.bills.filter(b => b.status === 'overdue').length
  if (view === 'reminders') n = s.reminders.filter(r => r.status === 'scheduled').length
  return n ? <span className="badge">{n}</span> : null
}
function Page({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) {
  return <section className="page"><header className="page-head"><div><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</header>{children}</section>
}
function Pill({ status }: { status: JobStatus }) { return <span className={'pill st-' + status}>{STATUS_LABEL[status]}</span> }
function Panel({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { removeEventListener('keydown', k); document.body.style.overflow = '' } }, [onClose])
  return <div className="overlay" onClick={onClose}><div className={'panel' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}><div className="panel-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close">&times;</button></div><div className="panel-body">{children}</div></div></div>
}
function useLookup() {
  const { s } = useDemo()
  return useMemo(() => ({
    cust: (id: string) => s.customers.find(c => c.id === id)!,
    eng: (id?: string) => s.engineers.find(e => e.id === id),
  }), [s.customers, s.engineers])
}
function EngDot({ id }: { id?: string }) {
  const { eng } = useLookup(); const e = eng(id)
  return e ? <span className="eng"><Avatar name={e.name} tone={e.colour} />{e.name}</span> : <span className="muted">Not booked</span>
}

// ---------- Today ----------
function Today() {
  const { s } = useDemo(); const ui = useUI(); const { cust } = useLookup()
  const t = today()
  const day = workdays(1)[0]
  const todays = s.jobs.filter(j => j.date === day).sort((a, b) => (a.slot ?? '').localeCompare(b.slot ?? ''))
  const unpaid = s.invoices.filter(i => i.status === 'unpaid')
  const overdue = unpaid.filter(i => i.due < t)
  const toInvoice = s.jobs.filter(j => j.status === 'done')
  const newJobs = s.jobs.filter(j => j.status === 'new')
  const certSoon = s.certificates.filter(c => c.expires <= addDays(t, 30) && c.expires >= t)
  const hour = new Date().getHours()
  return (
    <Page title={`${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}`} sub={`Here is everything happening at Brook Heating${day === t ? ' today' : ` on ${fmtDay(day)}`}. Anyone covering the office sees exactly this.`}>
      <div className="stats">
        <Stat icon={CalendarCheck} label={day === t ? 'Jobs today' : `Jobs ${fmtDate(day, { weekday: 'long' })}`} value={String(todays.length)} tone="blue" onClick={() => ui.setView('schedule')} />
        <Stat icon={Inbox} label="New enquiries to book" value={String(newJobs.length)} tone="warn" onClick={() => ui.setView('jobs')} />
        <Stat icon={Receipt} label="Ready to invoice" value={String(toInvoice.length)} tone="ok" onClick={() => ui.setView('jobs')} />
        <Stat icon={PoundSterling} label="Unpaid invoices" value={money(unpaid.reduce((a, i) => a + lineTotal(i.lines).total, 0))} note={overdue.length ? `${overdue.length} overdue` : 'None overdue'} tone={overdue.length ? 'bad' : 'blue'} onClick={() => ui.setView('money')} />
      </div>
      <div className="grid-2">
        <div className="col">
        <div className="card">
          <div className="card-head"><h2>{day === t ? 'Today’s jobs' : `Jobs on ${fmtDay(day)}`}</h2><button className="link-btn" onClick={() => ui.setView('schedule')}>Full schedule</button></div>
          <ul className="list">
            {todays.map(j => { const c = cust(j.customerId); return (
              <li key={j.id}><button className="row-btn" onClick={() => ui.setOpenJob(j.id)}>
                <span className="slot">{j.slot}</span>
                <span className="grow"><span className="t">{j.type}</span><span className="m">{c.name}, {c.area}</span></span>
                <span className="end"><EngDot id={j.engineerId} /><Pill status={j.status} /></span>
              </button></li>) })}
            {!todays.length && <li className="empty">Nothing booked.</li>}
          </ul>
        </div>
        <IncomeChart />
        </div>
        <div className="card">
          <div className="card-head"><h2>Needs attention</h2><span className="count"><AlertTriangle size={15} aria-hidden="true" />{newJobs.length + toInvoice.length + overdue.length + s.bills.filter(b => b.status === 'overdue').length + certSoon.length}</span></div>
          <ul className="list">
            {newJobs.map(j => <li key={j.id}><button className="row-btn" onClick={() => ui.setBookJob(j.id)}><span className="dot warn" /><span className="grow"><span className="t">Book {j.id}: {j.type}</span><span className="m">{cust(j.customerId).name}. {j.description}</span></span><span className="go">Book</span></button></li>)}
            {toInvoice.map(j => <li key={j.id}><button className="row-btn" onClick={() => ui.setOpenJob(j.id)}><span className="dot warn" /><span className="grow"><span className="t">Invoice {j.id}</span><span className="m">{cust(j.customerId).name}, finished {fmtDate(j.date)}</span></span><span className="go">Open</span></button></li>)}
            {overdue.map(i => <li key={i.id}><button className="row-btn" onClick={() => ui.setView('money')}><span className="dot bad" /><span className="grow"><span className="t">{i.id} is overdue</span><span className="m">{cust(i.customerId).name}{cust(i.customerId).note ? `. Note: ${cust(i.customerId).note}` : ''}</span></span><span className="go">Chase</span></button></li>)}
            {s.bills.filter(b => b.status === 'overdue').map(b => <li key={b.id}><button className="row-btn" onClick={() => ui.setView('money')}><span className="dot bad" /><span className="grow"><span className="t">Supplier bill overdue</span><span className="m">{b.supplier}, {money(b.amount)}</span></span><span className="go">View</span></button></li>)}
            {certSoon.map(c => <li key={c.id}><button className="row-btn" onClick={() => ui.setView('certificates')}><span className="dot" /><span className="grow"><span className="t">Certificate expiring {fmtDate(c.expires)}</span><span className="m">{c.address ?? cust(c.customerId).address}</span></span><span className="go">View</span></button></li>)}
          </ul>
        </div>
      </div>
    </Page>
  )
}
function IncomeChart() {
  const { s } = useDemo()
  const weeks = [3120, 4260, 3890, 5140, 4710, 0].map((v, i, a) => i === a.length - 1 ? s.invoices.filter(x => x.status === 'paid' && x.issued >= addDays(today(), -7)).reduce((t, x) => t + lineTotal(x.lines).total, 0) + 2380 : v)
  const max = Math.max(...weeks) * 1.15
  const labels = ['5 wks ago', '4 wks', '3 wks', '2 wks', 'Last wk', 'This wk']
  return <div className="card chart-card">
    <div className="card-head"><div><h2>Money in</h2><p className="m">Payments received each week</p></div><span className="big-num">{money(weeks.reduce((a, b) => a + b, 0))}<span className="m">last 6 weeks</span></span></div>
    <div className="bars" role="img" aria-label={`Weekly payments: ${weeks.map(w => money(w)).join(', ')}`}>
      {weeks.map((w, i) => <div key={i} className={'bar' + (i === weeks.length - 1 ? ' now' : '')}><span className="bar-v">{money(w).replace('.00', '')}</span><span className="bar-f" style={{ height: `${(w / max) * 100}%` }} /><span className="bar-l">{labels[i]}</span></div>)}
    </div>
  </div>
}
function Stat({ label, value, note, tone, icon: I, onClick }: { label: string; value: string; note?: string; tone?: 'warn' | 'bad' | 'ok' | 'blue'; icon: LucideIcon; onClick?: () => void }) {
  return <button className={'stat ' + (tone ?? 'blue')} onClick={onClick}><span className="stat-top"><span className="stat-ic"><I size={18} strokeWidth={1.8} aria-hidden="true" /></span><ChevronRight size={16} className="chev" aria-hidden="true" /></span><span className="stat-v">{value}</span><span className="stat-l">{label}</span>{note && <span className="stat-n">{note}</span>}</button>
}

// ---------- Jobs ----------
const FILTERS: { id: 'all' | JobStatus; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'new', label: 'New' }, { id: 'booked', label: 'Booked' }, { id: 'in_progress', label: 'In progress' }, { id: 'done', label: 'Finished' }, { id: 'invoiced', label: 'Invoiced' }, { id: 'paid', label: 'Paid' }]
function Jobs() {
  const { s } = useDemo(); const ui = useUI(); const { cust } = useLookup()
  const [f, setF] = useState<'all' | JobStatus>('all'); const [q, setQ] = useState(''); const [adding, setAdding] = useState(false)
  useEffect(() => { setF('all'); setQ('') }, [s.counters.job])
  const list = s.jobs.filter(j => (f === 'all' || j.status === f) && (!q || `${j.id} ${j.type} ${cust(j.customerId).name} ${cust(j.customerId).area} ${cust(j.customerId).postcode}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <Page title="Jobs" sub="Every job, from the first phone call to the money in the bank." actions={<button className="btn" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" />New job</button>}>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by status">{FILTERS.map(x => <button key={x.id} className={'chip' + (f === x.id ? ' on' : '')} aria-pressed={f === x.id} onClick={() => setF(x.id)}>{x.label} <span>{x.id === 'all' ? s.jobs.length : s.jobs.filter(j => j.status === x.id).length}</span></button>)}</div>
        <label className="search-wrap"><Search size={18} aria-hidden="true" /><input className="search" type="search" placeholder="Search name, area, postcode or job number" aria-label="Search jobs" value={q} onChange={e => setQ(e.target.value)} /></label>
      </div>
      <div className="table">
        <div className="tr th"><span>Job</span><span>Customer</span><span>When</span><span>Engineer</span><span>Status</span></div>
        {list.map(j => { const c = cust(j.customerId); return (
          <button key={j.id} className={'tr' + (j.fresh ? ' fresh' : '')} onClick={() => ui.setOpenJob(j.id)}>
            <span data-l="Job"><span className="t">{j.type}</span><span className="m">{j.id}</span></span>
            <span data-l="Customer" className="who"><Avatar name={c.name} /><span><span className="t">{c.name}</span><span className="m">{c.area}, {c.postcode}</span></span></span>
            <span data-l="When">{j.date ? `${fmtDay(j.date)}, ${j.slot}` : <span className="muted">Not booked</span>}</span>
            <span data-l="Engineer"><EngDot id={j.engineerId} /></span>
            <span data-l="Status"><Pill status={j.status} /></span>
          </button>) })}
        {!list.length && <div className="empty">No jobs match.</div>}
      </div>
      {adding && <NewJob onClose={() => setAdding(false)} />}
    </Page>
  )
}
function NewJob({ onClose }: { onClose: () => void }) {
  const { s, d } = useDemo(); const ui = useUI()
  const [c, setC] = useState(s.customers[0].id); const [t, setT] = useState<JobType>('Boiler breakdown'); const [desc, setDesc] = useState('')
  return <Panel title="New job" onClose={onClose}>
    <p className="help">Take the details once. They follow the job to the schedule, the quote, the invoice and the certificate, so nobody types them again.</p>
    <label className="field"><span>Customer</span><select value={c} onChange={e => setC(e.target.value)}>{s.customers.map(x => <option key={x.id} value={x.id}>{x.name}, {x.area}</option>)}</select></label>
    <label className="field"><span>Type of job</span><select value={t} onChange={e => setT(e.target.value as JobType)}>{JOB_TYPES.map(x => <option key={x}>{x}</option>)}</select></label>
    <label className="field"><span>What the customer said</span><textarea rows={3} value={desc} onChange={e => setDesc(e.target.value)} placeholder="For example: no hot water since this morning" /></label>
    <div className="panel-actions"><button className="btn" onClick={() => { const id = `JOB-${s.counters.job + 1}`; d({ type: 'createJob', customerId: c, jobType: t, description: desc }); onClose(); ui.setBookJob(id) }}>Create and book</button><button className="btn ghost" onClick={() => { d({ type: 'createJob', customerId: c, jobType: t, description: desc }); onClose() }}>Save for later</button></div>
  </Panel>
}
function JobPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { s, d } = useDemo(); const ui = useUI(); const { cust } = useLookup()
  const j = s.jobs.find(x => x.id === id); if (!j) return null
  const c = cust(j.customerId)
  const cert = s.certificates.find(x => x.jobId === j.id)
  return <Panel title={`${j.id} · ${j.type}`} onClose={onClose} wide>
    <div className="job-top"><Pill status={j.status} />{j.date && <span>{fmtDay(j.date)}, {j.slot === 'AM' ? 'morning' : 'afternoon'}</span>}<EngDot id={j.engineerId} /></div>
    <div className="grid-2 tight">
      <div>
        <h3>Customer</h3>
        <p className="kv"><button className="link-btn" onClick={() => { onClose(); ui.setOpenCustomer(c.id) }}>{c.name}</button><br />{c.address}, {c.area}, {c.postcode}<br />{c.phone}</p>
        <p className="kv"><span className="muted">Appliance</span><br />{c.appliance}</p>
        {c.note && <div className="note"><span>Office note</span>{c.note}</div>}
      </div>
      <div>
        <h3>The job</h3>
        <p className="kv">{j.description}</p>
        {j.parts.length > 0 && <p className="kv"><span className="muted">Parts</span><br />{j.parts.map(p => `${p.qty} x ${p.name}`).join(', ')}</p>}
        {j.quoteId && <p className="kv"><span className="muted">From quote</span><br />{j.quoteId}</p>}
        {cert && <p className="kv"><span className="muted">Certificate</span><br />{cert.id}, expires {fmtDate(cert.expires, { day: 'numeric', month: 'short', year: 'numeric' })}</p>}
      </div>
    </div>
    <h3>History</h3>
    <ol className="timeline">{j.history.map((h, i) => <li key={i}><span>{fmtDate(h.when)}</span>{h.text}</li>)}</ol>
    <div className="panel-actions">
      {(j.status === 'new' || j.status === 'booked') && <button className={j.status === 'new' ? 'btn' : 'btn ghost'} onClick={() => { onClose(); ui.setBookJob(j.id) }}>{j.status === 'new' ? 'Book this job' : 'Move booking'}</button>}
      {j.status === 'booked' && <button className="btn ghost" onClick={() => d({ type: 'status', jobId: j.id, status: 'in_progress' })}>Engineer on site</button>}
      {(j.status === 'booked' || j.status === 'in_progress') && <button className="btn" onClick={() => d({ type: 'status', jobId: j.id, status: 'done' })}>Mark as finished</button>}
      {j.status === 'done' && <button className="btn" onClick={() => d({ type: 'invoice', jobId: j.id })}>Create invoice from this job</button>}
      {j.invoiceId && <span className="done-note">Invoiced on {j.invoiceId}. A job can only be invoiced once.</span>}
    </div>
  </Panel>
}
function BookPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { s, d } = useDemo(); const { cust } = useLookup()
  const j = s.jobs.find(x => x.id === id)!
  const days = workdays(5)
  const [eng, setEng] = useState(j.engineerId ?? s.engineers[0].id); const [date, setDate] = useState(j.date ?? days[0]); const [slot, setSlot] = useState<Slot>(j.slot ?? 'AM')
  const warn = clashes(s, j.id, eng, date, slot)
  const c = cust(j.customerId)
  return <Panel title={`Book ${j.id}`} onClose={onClose}>
    <p className="help">{j.type} for {c.name}, {c.address}, {c.area}.</p>
    <label className="field"><span>Engineer</span><select value={eng} onChange={e => setEng(e.target.value)}>{s.engineers.map(e => <option key={e.id} value={e.id}>{e.name} (based in {e.area})</option>)}</select></label>
    <div className="field"><span>Day</span><div className="seg wrap">{days.map(x => <button key={x} className={date === x ? 'on' : ''} aria-pressed={date === x} onClick={() => setDate(x)}>{fmtDay(x)}</button>)}</div></div>
    <div className="field"><span>Time</span><div className="seg">{(['AM', 'PM'] as Slot[]).map(x => <button key={x} className={slot === x ? 'on' : ''} aria-pressed={slot === x} onClick={() => setSlot(x)}>{x === 'AM' ? 'Morning' : 'Afternoon'}</button>)}</div></div>
    {warn.length > 0 ? <div className="warn-box" role="alert"><span>Before you book</span>{warn.map((w, i) => <p key={i}>{w}</p>)}</div> : <div className="ok-box">No clashes. {s.engineers.find(e => e.id === eng)!.name} is free.</div>}
    <div className="panel-actions">
      <button className={warn.length ? 'btn ghost' : 'btn'} onClick={() => { d({ type: 'book', jobId: j.id, engineerId: eng, date, slot }); onClose() }}>{warn.length ? 'Book anyway' : 'Confirm booking'}</button>
    </div>
  </Panel>
}

// ---------- Schedule ----------
function Schedule() {
  const { s } = useDemo(); const ui = useUI(); const { cust } = useLookup()
  const days = workdays(5)
  const [day, setDay] = useState(days[0])
  const unbooked = s.jobs.filter(j => j.status === 'new')
  const cell = (e: string, d: string, sl: Slot) => s.jobs.filter(j => j.engineerId === e && j.date === d && j.slot === sl)
  return (
    <Page title="Engineers' schedule" sub="Every engineer's week in one place. Double bookings are flagged before they happen.">
      {unbooked.length > 0 && <div className="card slim"><div className="card-head"><h2>Waiting to be booked</h2></div><div className="chips">{unbooked.map(j => <button key={j.id} className="chip job" onClick={() => ui.setBookJob(j.id)}>{j.id} · {j.type} · {cust(j.customerId).area}<span className="go">Book</span></button>)}</div></div>}
      <div className="sched-days seg wrap" role="group" aria-label="Choose a day">{days.map(x => <button key={x} className={day === x ? 'on' : ''} aria-pressed={day === x} onClick={() => setDay(x)}>{fmtDay(x)}</button>)}</div>
      <div className="sched" style={{ ['--cols' as string]: days.length }}>
        <div className="sc-h" />{days.map(x => <div key={x} className={'sc-h' + (x === day ? ' sel' : '')}>{fmtDay(x)}</div>)}
        {s.engineers.map(e => (
          <div className="sc-row" key={e.id} style={{ display: 'contents' }}>
            <div className="sc-eng"><EngDot id={e.id} /><span className="m">{e.area}</span></div>
            {days.map(x => <div key={x} className={'sc-cell' + (x === day ? ' sel' : '')}>{(['AM', 'PM'] as Slot[]).map(sl => { const js = cell(e.id, x, sl); return (
              <div key={sl} className="sc-slot"><span className="sc-sl">{sl}</span>{js.length ? js.map(j => <button key={j.id} className={'sc-job st-' + j.status} style={{ borderColor: e.colour }} onClick={() => ui.setOpenJob(j.id)}><span className="t">{j.type}</span><span className="m">{cust(j.customerId).area}</span></button>) : <span className="sc-free">Free</span>}</div>) })}</div>)}
          </div>
        ))}
      </div>
    </Page>
  )
}

// ---------- Quotes ----------
function Quotes() {
  const { s, d } = useDemo(); const { cust } = useLookup()
  const [building, setBuilding] = useState(false)
  return (
    <Page title="Quotes" sub={`Every quote uses the current price list, last updated ${fmtDate(s.priceListUpdated, { day: 'numeric', month: 'long' })}.`} actions={<button className="btn" onClick={() => setBuilding(true)}><Plus size={18} aria-hidden="true" />New quote</button>}>
      <div className="table q">
        <div className="tr th"><span>Quote</span><span>Customer</span><span>Total</span><span>Status</span><span /></div>
        {s.quotes.map(q => { const c = cust(q.customerId); const t = lineTotal(q.lines); return (
          <div key={q.id} className="tr static">
            <span data-l="Quote"><span className="t">{q.id}</span><span className="m">{fmtDate(q.created)}</span></span>
            <span data-l="Customer"><span className="t">{c.name}</span><span className="m">{q.lines.map(l => l.name).join(', ')}</span></span>
            <span data-l="Total">{money(t.total)}<span className="m">inc. VAT</span></span>
            <span data-l="Status"><span className={'pill q-' + q.status}>{q.status === 'draft' ? 'Draft' : q.status === 'sent' ? 'Sent' : 'Accepted'}</span></span>
            <span data-l="">{q.status !== 'accepted' ? <button className="btn small" onClick={() => d({ type: 'acceptQuote', quoteId: q.id })}>Customer accepted</button> : <span className="m">Job {q.jobId}</span>}</span>
          </div>) })}
      </div>
      {building && <QuoteBuilder onClose={() => setBuilding(false)} />}
    </Page>
  )
}
function QuoteBuilder({ onClose }: { onClose: () => void }) {
  const { s, d } = useDemo()
  const [c, setC] = useState(s.customers[0].id)
  const [lines, setLines] = useState<QuoteLine[]>([])
  const [pick, setPick] = useState(s.prices[0].id)
  const add = () => { const p = s.prices.find(x => x.id === pick)!; setLines(ls => ls.some(l => l.itemId === p.id) ? ls.map(l => l.itemId === p.id ? { ...l, qty: l.qty + 1 } : l) : [...ls, { itemId: p.id, name: p.name, qty: 1, price: p.price }]) }
  const t = lineTotal(lines)
  return <Panel title="New quote" onClose={onClose} wide>
    <p className="help">Prices come straight from the price list, so a quote can&rsquo;t go out at last year&rsquo;s prices.</p>
    <label className="field"><span>Customer</span><select value={c} onChange={e => setC(e.target.value)}>{s.customers.map(x => <option key={x.id} value={x.id}>{x.name}, {x.area}</option>)}</select></label>
    <div className="field"><span>Add from the price list</span><div className="add-row"><select value={pick} onChange={e => setPick(e.target.value)} aria-label="Price list item">{s.prices.map(p => <option key={p.id} value={p.id}>{p.name} ({money(p.price)} {p.unit})</option>)}</select><button className="btn ghost" onClick={add}>Add</button></div></div>
    <div className="lines">
      {lines.map(l => <div className="line" key={l.itemId}><span className="grow">{l.name}</span><input type="number" min={1} value={l.qty} aria-label={`Quantity of ${l.name}`} onChange={e => setLines(ls => ls.map(x => x.itemId === l.itemId ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x))} /><span className="amt">{money(l.qty * l.price)}</span><button className="icon-btn" aria-label={`Remove ${l.name}`} onClick={() => setLines(ls => ls.filter(x => x.itemId !== l.itemId))}>&times;</button></div>)}
      {!lines.length && <div className="empty">Add items to build the quote.</div>}
      {lines.length > 0 && <div className="totals"><span>Subtotal</span><span>{money(t.net)}</span><span>VAT 20%</span><span>{money(t.vat)}</span><span className="big">Total</span><span className="big">{money(t.total)}</span></div>}
    </div>
    <div className="panel-actions"><button className="btn ghost" disabled={!lines.length} onClick={() => { d({ type: 'saveQuote', customerId: c, lines, send: false }); onClose() }}>Save draft</button><button className="btn" disabled={!lines.length} onClick={() => { d({ type: 'saveQuote', customerId: c, lines, send: true }); onClose() }}>Email quote</button></div>
  </Panel>
}

// ---------- Money ----------
function Money() {
  const { s, d } = useDemo(); const { cust } = useLookup()
  const [tab, setTab] = useState<'inv' | 'bills'>('inv')
  const t = today()
  const unpaid = s.invoices.filter(i => i.status === 'unpaid')
  return (
    <Page title="Invoices and bills" sub="Who owes you, and who you owe, at a glance. No more reading through old emails.">
      <div className="stats three">
        <div className="stat static"><span className="stat-l">Customers owe you</span><span className="stat-v">{money(unpaid.reduce((a, i) => a + lineTotal(i.lines).total, 0))}</span><span className="stat-n">{unpaid.length} unpaid invoice{unpaid.length === 1 ? '' : 's'}</span></div>
        <div className={'stat static' + (unpaid.some(i => i.due < t) ? ' bad' : '')}><span className="stat-l">Overdue</span><span className="stat-v">{money(unpaid.filter(i => i.due < t).reduce((a, i) => a + lineTotal(i.lines).total, 0))}</span></div>
        <div className="stat static"><span className="stat-l">You owe suppliers</span><span className="stat-v">{money(s.bills.filter(b => b.status !== 'paid').reduce((a, b) => a + b.amount, 0))}</span></div>
      </div>
      <div className="seg tabs" role="tablist"><button role="tab" aria-selected={tab === 'inv'} className={tab === 'inv' ? 'on' : ''} onClick={() => setTab('inv')}>Customer invoices</button><button role="tab" aria-selected={tab === 'bills'} className={tab === 'bills' ? 'on' : ''} onClick={() => setTab('bills')}>Supplier bills</button></div>
      {tab === 'inv' ? <div className="table inv">
        <div className="tr th"><span>Invoice</span><span>Customer</span><span>Amount</span><span>Status</span><span /></div>
        {s.invoices.map(i => { const c = cust(i.customerId); const over = i.status === 'unpaid' && i.due < t; return (
          <div key={i.id} className="tr static">
            <span data-l="Invoice"><span className="t">{i.id}</span><span className="m">From {i.jobId}, issued {fmtDate(i.issued)}</span></span>
            <span data-l="Customer"><span className="t">{c.name}</span>{c.note && i.status === 'unpaid' ? <span className="m note-inline">{c.note}</span> : <span className="m">{c.area}</span>}</span>
            <span data-l="Amount">{money(lineTotal(i.lines).total)}</span>
            <span data-l="Status">{i.status === 'paid' ? <span className="pill st-paid">Paid</span> : over ? <span className="pill bad">Overdue since {fmtDate(i.due)}</span> : <span className="pill st-booked">Due {fmtDate(i.due)}</span>}{i.remindersSent > 0 && i.status === 'unpaid' && <span className="m">{i.remindersSent} reminder{i.remindersSent > 1 ? 's' : ''} sent</span>}</span>
            <span data-l="" className="acts">{i.status === 'unpaid' && <><button className="btn small ghost" onClick={() => d({ type: 'chase', invoiceId: i.id })}>Send reminder</button><button className="btn small" onClick={() => d({ type: 'paid', invoiceId: i.id })}>Mark paid</button></>}</span>
          </div>) })}
      </div> : <div className="table inv">
        <div className="tr th"><span>Supplier</span><span>Reference</span><span>Amount</span><span>Status</span><span /></div>
        {s.bills.map(b => <div key={b.id} className="tr static">
          <span data-l="Supplier"><span className="t">{b.supplier}</span>{b.note && <span className="m note-inline">{b.note}</span>}</span>
          <span data-l="Reference">{b.ref}</span>
          <span data-l="Amount">{money(b.amount)}</span>
          <span data-l="Status">{b.status === 'paid' ? <span className="pill st-paid">Paid</span> : b.status === 'overdue' ? <span className="pill bad">Overdue since {fmtDate(b.due)}</span> : <span className="pill st-booked">Due {fmtDate(b.due)}</span>}</span>
          <span data-l="" className="acts">{b.status !== 'paid' && <button className="btn small" onClick={() => d({ type: 'payBill', id: b.id })}>Mark paid</button>}</span>
        </div>)}
      </div>}
    </Page>
  )
}

// ---------- Customers ----------
function Customers() {
  const { s } = useDemo(); const ui = useUI(); const [q, setQ] = useState('')
  const list = s.customers.filter(c => !q || `${c.name} ${c.address} ${c.area} ${c.postcode}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Customers" sub="Everything the office knows about a customer, including the things that used to live in one person's head.">
      <div className="toolbar"><label className="search-wrap"><Search size={18} aria-hidden="true" /><input className="search" type="search" placeholder="Search name, street, area or postcode" aria-label="Search customers" value={q} onChange={e => setQ(e.target.value)} /></label></div>
      <div className="cards">
        {list.map(c => <button key={c.id} className="ccard" onClick={() => ui.setOpenCustomer(c.id)}>
          <span className="ccard-top"><Avatar name={c.name} size={40} /><span className="grow"><span className="t">{c.name}</span><span className="m">{c.area}, {c.postcode}</span></span><span className="kind">{c.kind}</span></span>
          {c.note && <span className="note small"><span>Office note</span>{c.note}</span>}
        </button>)}
      </div>
    </Page>
  )
}
function CustomerPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { s } = useDemo(); const ui = useUI()
  const c = s.customers.find(x => x.id === id)!
  const jobs = s.jobs.filter(j => j.customerId === id)
  const invs = s.invoices.filter(i => i.customerId === id)
  const certs = s.certificates.filter(x => x.customerId === id)
  return <Panel title={c.name} onClose={onClose} wide>
    <div className="grid-2 tight">
      <div><p className="kv">{c.kind} customer<br />{c.address}, {c.area}, {c.postcode}<br />{c.phone}<br />{c.email}</p><p className="kv"><span className="muted">Appliance</span><br />{c.appliance}<br /><span className="muted">Last service {fmtDate(c.lastService, { day: 'numeric', month: 'short', year: 'numeric' })}</span></p></div>
      <div>{c.note ? <div className="note"><span>Office note</span>{c.note}</div> : <p className="muted">No office notes.</p>}</div>
    </div>
    <h3>Jobs</h3>
    <ul className="list">{jobs.map(j => <li key={j.id}><button className="row-btn" onClick={() => { onClose(); ui.setOpenJob(j.id) }}><span className="grow"><span className="t">{j.id} · {j.type}</span><span className="m">{j.date ? fmtDay(j.date) : 'Not booked'}</span></span><Pill status={j.status} /></button></li>)}</ul>
    {invs.length > 0 && <><h3>Invoices</h3><ul className="list">{invs.map(i => <li key={i.id} className="li-static"><span className="grow"><span className="t">{i.id}</span><span className="m">{fmtDate(i.issued)}</span></span><span>{money(lineTotal(i.lines).total)}</span><span className={'pill ' + (i.status === 'paid' ? 'st-paid' : 'st-booked')}>{i.status === 'paid' ? 'Paid' : 'Unpaid'}</span></li>)}</ul></>}
    {certs.length > 0 && <><h3>Certificates</h3><ul className="list">{certs.map(x => <li key={x.id} className="li-static"><span className="grow"><span className="t">{x.id} · {x.type}</span><span className="m">{x.address ?? c.address}</span></span><span className="m">Expires {fmtDate(x.expires, { day: 'numeric', month: 'short', year: 'numeric' })}</span></li>)}</ul></>}
  </Panel>
}

// ---------- Certificates ----------
function Certificates() {
  const { s } = useDemo(); const { cust, eng } = useLookup()
  const [q, setQ] = useState(''); const [open, setOpen] = useState<string | null>(null)
  const t = today()
  const list = s.certificates.filter(c => { const cu = cust(c.customerId); return !q || `${c.address ?? ''} ${cu.name} ${cu.address} ${cu.area} ${cu.postcode} ${c.id}`.toLowerCase().includes(q.toLowerCase()) })
  const cert = s.certificates.find(c => c.id === open)
  return (
    <Page title="Certificates" sub="Every gas safety record and service record, attached to its job. Search by address and it's there in seconds.">
      <div className="toolbar"><label className="search-wrap big"><Search size={20} aria-hidden="true" /><input className="search" type="search" placeholder="Try 'Selly Oak' or 'Dawlish Road'" aria-label="Search certificates by address" value={q} onChange={e => setQ(e.target.value)} /></label></div>
      <div className="table cert">
        <div className="tr th"><span>Certificate</span><span>Property</span><span>Issued</span><span>Expires</span></div>
        {list.map(c => { const soon = c.expires <= addDays(t, 30); return (
          <button key={c.id} className="tr" onClick={() => setOpen(c.id)}>
            <span data-l="Certificate"><span className="t">{c.type}</span><span className="m">{c.id}</span></span>
            <span data-l="Property"><span className="t">{c.address ?? `${cust(c.customerId).address}, ${cust(c.customerId).area}`}</span><span className="m">{cust(c.customerId).name}</span></span>
            <span data-l="Issued">{fmtDate(c.issued, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <span data-l="Expires">{soon ? <span className="pill warn">{fmtDate(c.expires, { day: 'numeric', month: 'short', year: 'numeric' })}</span> : fmtDate(c.expires, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </button>) })}
        {!list.length && <div className="empty">No certificates found for that address.</div>}
      </div>
      {cert && <Panel title={cert.id} onClose={() => setOpen(null)}>
        <div className="certdoc">
          <div className="certdoc-head"><Logo /><div><div className="t">{cert.type}</div><div className="m">Brook Heating · Gas Safe registered (demo)</div></div></div>
          <dl><dt>Property</dt><dd>{cert.address ?? `${cust(cert.customerId).address}, ${cust(cert.customerId).area}`}</dd><dt>Customer</dt><dd>{cust(cert.customerId).name}</dd><dt>Appliances checked</dt><dd>{cert.appliances.join(', ')}</dd><dt>Result</dt><dd>{cert.result}</dd><dt>Engineer</dt><dd>{eng(cert.engineerId)?.name}</dd><dt>Issued</dt><dd>{fmtDate(cert.issued, { day: 'numeric', month: 'long', year: 'numeric' })}</dd><dt>Next check due by</dt><dd>{fmtDate(cert.expires, { day: 'numeric', month: 'long', year: 'numeric' })}</dd><dt>From job</dt><dd>{cert.jobId}</dd></dl>
        </div>
        <div className="panel-actions"><button className="btn ghost" onClick={() => setOpen(null)}>Close</button><button className="btn" onClick={() => { setOpen(null) }}>Email to customer</button></div>
      </Panel>}
    </Page>
  )
}

// ---------- Reminders ----------
function Reminders() {
  const { s, d } = useDemo(); const ui = useUI(); const { cust } = useLookup()
  const list = [...s.reminders].sort((a, b) => a.due.localeCompare(b.due))
  return (
    <Page title="Service reminders" sub="Customers due an annual service get a reminder automatically, a month before it's due.">
      <div className="ok-box wide">Automatic reminders are on. They go out 30 days before each service is due, so customers don&rsquo;t drift to someone else.</div>
      <div className="table rem">
        <div className="tr th"><span>Customer</span><span>Service due</span><span>Reminder</span><span /></div>
        {list.map(r => { const c = cust(r.customerId); return (
          <div key={r.customerId} className="tr static">
            <span data-l="Customer"><span className="t">{c.name}</span><span className="m">{c.appliance}, {c.area}</span></span>
            <span data-l="Service due">{fmtDate(r.due, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <span data-l="Reminder">{r.status === 'booked' ? <span className="pill st-paid">Service booked</span> : r.status === 'sent' ? <span className="pill st-booked">Sent {fmtDate(r.sentOn)}</span> : <span className="pill">Goes out {fmtDate(addDays(r.due, -30))}</span>}</span>
            <span data-l="" className="acts">{r.status === 'scheduled' && <button className="btn small ghost" onClick={() => d({ type: 'serviceReminder', customerId: r.customerId })}>Send now</button>}{r.status === 'sent' && <button className="btn small" onClick={() => { d({ type: 'createJob', customerId: r.customerId, jobType: 'Annual boiler service', description: 'Booked from service reminder' }); ui.setView('jobs') }}>Customer replied</button>}</span>
          </div>) })}
      </div>
    </Page>
  )
}

// ---------- Prices ----------
function Prices() {
  const { s, d } = useDemo()
  return (
    <Page title="Price list" sub={`One price list for the whole business, last updated ${fmtDate(s.priceListUpdated, { day: 'numeric', month: 'long' })}. Change a price here and every new quote uses it.`}>
      <div className="table price">
        <div className="tr th"><span>Item</span><span>Category</span><span>Unit</span><span>Price (ex VAT)</span></div>
        {s.prices.map(p => <div key={p.id} className="tr static">
          <span data-l="Item"><span className="t">{p.name}</span></span>
          <span data-l="Category">{p.category}</span>
          <span data-l="Unit">{p.unit}</span>
          <span data-l="Price"><span className="money-in">£<input type="number" step="1" min="0" defaultValue={p.price} aria-label={`Price for ${p.name}`} onBlur={e => { const v = Number(e.target.value); if (v > 0 && v !== p.price) d({ type: 'price', id: p.id, price: v }) }} /></span></span>
        </div>)}
      </div>
    </Page>
  )
}

