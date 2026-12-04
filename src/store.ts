import { createContext, useContext } from 'react'
import type { DemoState, Job, JobStatus, JobType, QuoteLine, Slot, Certificate } from './data'
import { seed, today, addDays, fmtDate } from './data'

export type Action =
  | { type: 'reset' }
  | { type: 'toast'; text?: string }
  | { type: 'createJob'; customerId: string; jobType: JobType; description: string }
  | { type: 'book'; jobId: string; engineerId: string; date: string; slot: Slot }
  | { type: 'status'; jobId: string; status: JobStatus }
  | { type: 'invoice'; jobId: string }
  | { type: 'paid'; invoiceId: string }
  | { type: 'chase'; invoiceId: string }
  | { type: 'saveQuote'; customerId: string; lines: QuoteLine[]; send: boolean }
  | { type: 'acceptQuote'; quoteId: string }
  | { type: 'price'; id: string; price: number }
  | { type: 'serviceReminder'; customerId: string }
  | { type: 'payBill'; id: string }

export function init(): DemoState { return seed() }

const log = (j: Job, text: string): Job => ({ ...j, history: [...j.history, { when: today(), text }] })

export function reducer(s: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'reset': return { ...seed(), toast: 'Demo reset. Everything is back to the start.' }
    case 'toast': return { ...s, toast: a.text }
    case 'createJob': {
      const id = `JOB-${s.counters.job + 1}`
      const job: Job = { fresh: true, id, customerId: a.customerId, type: a.jobType, status: 'new', description: a.description || 'New enquiry', parts: [], created: today(), history: [{ when: today(), text: 'Job created from phone call' }] }
      return { ...s, jobs: [job, ...s.jobs], counters: { ...s.counters, job: s.counters.job + 1 }, toast: `${id} created. Book it in from the schedule or the job itself.` }
    }
    case 'book': {
      const eng = s.engineers.find(e => e.id === a.engineerId)!
      return {
        ...s,
        jobs: s.jobs.map(j => j.id === a.jobId ? log({ ...j, fresh: false, engineerId: a.engineerId, date: a.date, slot: a.slot, status: j.status === 'new' ? 'booked' : j.status }, `Booked with ${eng.name} for ${fmtDate(a.date)} ${a.slot}`) : j),
        reminders: s.reminders.map(r => {
          const job = s.jobs.find(j => j.id === a.jobId)
          return job && job.type === 'Annual boiler service' && r.customerId === job.customerId ? { ...r, status: 'booked' } : r
        }),
        toast: `Booked with ${eng.name} on ${fmtDate(a.date, { weekday: 'long', day: 'numeric', month: 'short' })}, ${a.slot === 'AM' ? 'morning' : 'afternoon'}.`,
      }
    }
    case 'status': {
      let s2: DemoState = { ...s, jobs: s.jobs.map(j => j.id === a.jobId ? log({ ...j, status: a.status }, a.status === 'done' ? 'Marked as finished' : a.status === 'in_progress' ? 'Engineer on site' : `Status changed`) : j) }
      // finishing a gas safety job issues its certificate automatically
      const job = s.jobs.find(j => j.id === a.jobId)!
      if (a.status === 'done' && job.type === 'Gas safety certificate' && !s.certificates.some(c => c.jobId === job.id)) {
        const n = s.counters.cert + 1
        const cust = s.customers.find(c => c.id === job.customerId)!
        const cert: Certificate = { id: `CP12-0${n}`, jobId: job.id, customerId: job.customerId, type: 'Landlord gas safety record (CP12)', issued: today(), expires: addDays(today(), 365), engineerId: job.engineerId ?? 'e1', appliances: ['Boiler'], result: 'Pass', address: `${cust.address}, ${cust.area}, ${cust.postcode}` }
        s2 = { ...s2, certificates: [cert, ...s2.certificates], counters: { ...s2.counters, cert: n }, toast: `Finished. Certificate ${cert.id} saved to the job and the customer record.` }
      } else s2.toast = a.status === 'done' ? `${job.id} finished. It’s ready to invoice.` : undefined
      return s2
    }
    case 'invoice': {
      const job = s.jobs.find(j => j.id === a.jobId)!
      if (job.invoiceId) return { ...s, toast: `${job.id} is already on ${job.invoiceId}. It can’t be invoiced twice.` }
      const id = `INV-${s.counters.invoice + 1}`
      const P = (pid: string, qty: number): QuoteLine => { const p = s.prices.find(x => x.id === pid)!; return { itemId: pid, name: p.name, qty, price: p.price } }
      const base: Record<string, QuoteLine[]> = {
        'Boiler breakdown': [P('p2', 1), P('p3', 1)], 'Annual boiler service': [P('p1', 1)], 'Gas safety certificate': [P('p4', 1)],
        'Radiator replacement': [P('p3', 2)], 'Boiler installation': [P('p10', 1)], 'Powerflush': [P('p9', 1)], 'Leak repair': [P('p2', 1)],
      }
      const quote = job.quoteId ? s.quotes.find(q => q.id === job.quoteId) : undefined
      const partLines = job.parts.map(pt => { const p = s.prices.find(x => x.name === pt.name); return p ? { itemId: p.id, name: p.name, qty: pt.qty, price: p.price } : null }).filter(Boolean) as QuoteLine[]
      const lines = quote ? quote.lines : [...base[job.type], ...partLines]
      return {
        ...s,
        invoices: [{ id, jobId: job.id, customerId: job.customerId, issued: today(), due: addDays(today(), 14), lines, status: 'unpaid', remindersSent: 0 }, ...s.invoices],
        jobs: s.jobs.map(j => j.id === job.id ? log({ ...j, status: 'invoiced', invoiceId: id }, `Invoice ${id} created and emailed`) : j),
        counters: { ...s.counters, invoice: s.counters.invoice + 1 },
        toast: `${id} created from ${job.id} and emailed to the customer.`,
      }
    }
    case 'paid': {
      const inv = s.invoices.find(i => i.id === a.invoiceId)!
      return {
        ...s,
        invoices: s.invoices.map(i => i.id === a.invoiceId ? { ...i, status: 'paid' } : i),
        jobs: s.jobs.map(j => j.id === inv.jobId ? log({ ...j, status: 'paid' }, `Payment received for ${inv.id}`) : j),
        toast: `${inv.id} marked as paid.`,
      }
    }
    case 'chase': return {
      ...s, invoices: s.invoices.map(i => i.id === a.invoiceId ? { ...i, remindersSent: i.remindersSent + 1 } : i),
      toast: `Payment reminder sent for ${a.invoiceId}.`,
    }
    case 'saveQuote': {
      const id = `QUO-${s.counters.quote + 1}`
      return { ...s, quotes: [{ id, customerId: a.customerId, created: today(), lines: a.lines, status: a.send ? 'sent' : 'draft', priceListVersion: s.priceListUpdated }, ...s.quotes], counters: { ...s.counters, quote: s.counters.quote + 1 }, toast: a.send ? `${id} emailed to the customer, using today’s price list.` : `${id} saved as a draft.` }
    }
    case 'acceptQuote': {
      const q = s.quotes.find(x => x.id === a.quoteId)!
      const id = `JOB-${s.counters.job + 1}`
      const names = q.lines.map(l => l.name).join(' ')
      const jt: JobType = /supply and fit/i.test(names) ? 'Boiler installation' : /Powerflush/i.test(names) ? 'Powerflush' : /radiator/i.test(names) ? 'Radiator replacement' : /certificate/i.test(names) ? 'Gas safety certificate' : /service/i.test(names) ? 'Annual boiler service' : 'Leak repair'
      const job: Job = { id, customerId: q.customerId, type: jt, status: 'new', description: `From accepted quote ${q.id}: ${q.lines.map(l => l.name).join(', ')}`, parts: q.lines.filter(l => !/Labour|call-out|service|certificate/i.test(l.name)).map(l => ({ name: l.name, qty: l.qty })), quoteId: q.id, created: today(), history: [{ when: today(), text: `Created from accepted quote ${q.id}` }] }
      return { ...s, quotes: s.quotes.map(x => x.id === q.id ? { ...x, status: 'accepted', jobId: id } : x), jobs: [job, ...s.jobs], counters: { ...s.counters, job: s.counters.job + 1 }, toast: `Quote accepted. ${id} is ready to book.` }
    }
    case 'price': return { ...s, prices: s.prices.map(p => p.id === a.id ? { ...p, price: a.price } : p), priceListUpdated: today(), toast: 'Price updated. Every new quote uses it from now on.' }
    case 'serviceReminder': return { ...s, reminders: s.reminders.map(r => r.customerId === a.customerId ? { ...r, status: 'sent', sentOn: today() } : r), toast: 'Service reminder sent.' }
    case 'payBill': return { ...s, bills: s.bills.map(b => b.id === a.id ? { ...b, status: 'paid' } : b), toast: 'Supplier bill marked as paid.' }
  }
}

/** Warnings shown before a booking is confirmed. */
export function clashes(s: DemoState, jobId: string, engineerId: string, date: string, slot: Slot): string[] {
  const job = s.jobs.find(j => j.id === jobId)
  const out: string[] = []
  const busy = s.jobs.find(j => j.id !== jobId && j.engineerId === engineerId && j.date === date && j.slot === slot && j.status !== 'paid')
  if (busy) {
    const c = s.customers.find(x => x.id === busy.customerId)!
    out.push(`${s.engineers.find(e => e.id === engineerId)!.name} is already booked that ${slot === 'AM' ? 'morning' : 'afternoon'} (${busy.id}, ${c.area}).`)
  }
  if (job) {
    const same = s.jobs.find(j => j.id !== jobId && j.customerId === job.customerId && j.date === date && j.engineerId && j.engineerId !== engineerId)
    if (same) out.push(`${s.engineers.find(e => e.id === same.engineerId)!.name} is already going to this address that day (${same.id}). Send one engineer instead?`)
  }
  return out
}

export const Ctx = createContext<{ s: DemoState; d: (a: Action) => void } | null>(null)
export function useDemo() { const v = useContext(Ctx); if (!v) throw new Error('no ctx'); return v }
