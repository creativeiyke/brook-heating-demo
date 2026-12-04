// Sample data for the Brook Heating demo. Everything here is generated fresh
// on each visit, relative to today's date, and never leaves the browser.

export type Slot = 'AM' | 'PM'
export type JobStatus = 'new' | 'booked' | 'in_progress' | 'done' | 'invoiced' | 'paid'
export type JobType =
  | 'Boiler breakdown'
  | 'Annual boiler service'
  | 'Gas safety certificate'
  | 'Radiator replacement'
  | 'Boiler installation'
  | 'Powerflush'
  | 'Leak repair'

export interface Engineer { id: string; name: string; area: string; colour: string }
export interface Customer {
  id: string; name: string; kind: 'Home' | 'Landlord' | 'Commercial'
  address: string; area: string; postcode: string; phone: string; email: string
  appliance: string; lastService: string; note?: string
}
export interface Part { name: string; qty: number }
export interface Job {
  id: string; customerId: string; type: JobType; status: JobStatus
  engineerId?: string; date?: string; slot?: Slot
  description: string; parts: Part[]; invoiceId?: string; quoteId?: string
  created: string; history: { when: string; text: string }[]; fresh?: boolean
}
export interface PriceItem { id: string; name: string; unit: string; price: number; category: string }
export interface QuoteLine { itemId: string; name: string; qty: number; price: number }
export interface Quote {
  id: string; customerId: string; created: string; lines: QuoteLine[]
  status: 'draft' | 'sent' | 'accepted'; priceListVersion: string; jobId?: string
}
export interface Invoice {
  id: string; jobId: string; customerId: string; issued: string; due: string
  lines: QuoteLine[]; status: 'unpaid' | 'paid'; remindersSent: number
}
export interface Certificate {
  id: string; jobId: string; customerId: string; type: string
  issued: string; expires: string; engineerId: string; appliances: string[]; result: string; address?: string
}
export interface SupplierBill {
  id: string; supplier: string; ref: string; amount: number; due: string; status: 'paid' | 'due' | 'overdue'; note?: string
}
export interface Reminder { customerId: string; due: string; status: 'scheduled' | 'sent' | 'booked'; sentOn?: string }

export interface DemoState {
  engineers: Engineer[]; customers: Customer[]; jobs: Job[]; prices: PriceItem[]
  priceListUpdated: string; quotes: Quote[]; invoices: Invoice[]; certificates: Certificate[]
  bills: SupplierBill[]; reminders: Reminder[]; toast?: string; counters: { job: number; quote: number; invoice: number; cert: number }
}

// ---------- dates ----------
const DAY = 86400000
export function iso(d: Date): string {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}
export function addDays(base: string, n: number): string {
  const [y, m, d] = base.split('-').map(Number)
  return iso(new Date(new Date(y, m - 1, d).getTime() + n * DAY))
}
export function today(): string { return iso(new Date()) }
/** Next working day on or after the given date. */
export function workday(base: string): string {
  let d = base
  for (;;) {
    const [y, m, dd] = d.split('-').map(Number)
    const wd = new Date(y, m - 1, dd).getDay()
    if (wd !== 0 && wd !== 6) return d
    d = addDays(d, 1)
  }
}
/** The next n working days starting today (or Monday if it's the weekend). */
export function workdays(n: number, start = today()): string[] {
  const out: string[] = []
  let d = workday(start)
  while (out.length < n) { out.push(d); d = workday(addDays(d, 1)) }
  return out
}
export function prevWorkday(base: string, back: number): string {
  let d = base, k = 0
  while (k < back) {
    d = addDays(d, -1)
    const [y, m, dd] = d.split('-').map(Number)
    const wd = new Date(y, m - 1, dd).getDay()
    if (wd !== 0 && wd !== 6) k++
  }
  return d
}
export function fmtDate(s?: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  if (!s) return ''
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', opts)
}
export function fmtDay(s: string): string { return fmtDate(s, { weekday: 'short', day: 'numeric', month: 'short' }) }
export function money(n: number): string {
  return n.toLocaleString('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 })
}
export function lineTotal(lines: QuoteLine[]): { net: number; vat: number; total: number } {
  const net = lines.reduce((s, l) => s + l.qty * l.price, 0)
  const vat = Math.round(net * 0.2 * 100) / 100
  return { net, vat, total: net + vat }
}

// ---------- seed ----------
export function seed(): DemoState {
  const t = today()
  const days = workdays(5)
  const past = (n: number) => prevWorkday(t, n)

  const engineers: Engineer[] = [
    { id: 'e1', name: 'Dan Hughes', area: 'Sutton Coldfield', colour: '#2f6db5' },
    { id: 'e2', name: 'Priya Shah', area: 'Edgbaston', colour: '#b5532f' },
    { id: 'e3', name: 'Tom Walsh', area: 'Solihull', colour: '#2f8a5b' },
    { id: 'e4', name: 'Kev Lewis', area: 'Halesowen', colour: '#7a4fb0' },
    { id: 'e5', name: 'Amir Khan', area: 'Erdington', colour: '#a8852a' },
  ]

  const customers: Customer[] = [
    { id: 'c1', name: 'Helen Morris', kind: 'Home', address: '27 Wentworth Road', area: 'Harborne', postcode: 'B17 9SN', phone: '07700 900112', email: 'helen.m@example.com', appliance: 'Worcester Greenstar 30i combi', lastService: addDays(t, -340) },
    { id: 'c2', name: 'Raj Patel', kind: 'Home', address: '8 Elmdon Close', area: 'Solihull', postcode: 'B91 2QT', phone: '07700 900245', email: 'raj.patel@example.com', appliance: 'Vaillant ecoTEC plus 832', lastService: addDays(t, -351), note: 'Pays on the second reminder. Always polite, never late after that.' },
    { id: 'c3', name: 'Lakeside Lettings', kind: 'Landlord', address: '4 portfolio properties', area: 'Selly Oak', postcode: 'B29', phone: '0121 496 0187', email: 'maintenance@example.com', appliance: 'Mixed, see properties', lastService: addDays(t, -300), note: 'Needs gas safety certificates sent to the office, not the tenant.' },
    { id: 'c4', name: 'Grace Okafor', kind: 'Home', address: '61 Valentine Road', area: 'Kings Heath', postcode: 'B14 7AJ', phone: '07700 900318', email: 'grace.o@example.com', appliance: 'Ideal Logic+ C30', lastService: addDays(t, -362) },
    { id: 'c5', name: 'Northfield Dental Practice', kind: 'Commercial', address: '112 Bristol Road South', area: 'Northfield', postcode: 'B31 2NP', phone: '0121 496 0422', email: 'office@example.com', appliance: '2 x Baxi commercial boilers', lastService: addDays(t, -200), note: 'Biggest commercial account. Invoices to the practice manager only.' },
    { id: 'c6', name: 'Martin and Sue Clarke', kind: 'Home', address: '15 Moor Hall Drive', area: 'Sutton Coldfield', postcode: 'B75 6LN', phone: '07700 900533', email: 'clarkes@example.com', appliance: 'Viessmann Vitodens 100', lastService: addDays(t, -330) },
    { id: 'c7', name: 'Aisha Begum', kind: 'Home', address: '3 Church Road', area: 'Edgbaston', postcode: 'B15 3TF', phone: '07700 900671', email: 'aisha.b@example.com', appliance: 'Worcester Greenstar 25i combi', lastService: addDays(t, -150) },
    { id: 'c8', name: 'The Old Bakery Café', kind: 'Commercial', address: '9 High Street', area: 'Harborne', postcode: 'B17 9NT', phone: '0121 496 0784', email: 'hello@example.com', appliance: 'Ideal Logic Max System', lastService: addDays(t, -280) },
    { id: 'c9', name: 'David Evans', kind: 'Home', address: '44 Gravelly Lane', area: 'Erdington', postcode: 'B23 6LR', phone: '07700 900829', email: 'd.evans@example.com', appliance: 'Baxi 800 Combi', lastService: addDays(t, -356) },
    { id: 'c10', name: 'Sophie Turner', kind: 'Home', address: '72 Hagley Road West', area: 'Quinton', postcode: 'B32 1AA', phone: '07700 900904', email: 'sophie.t@example.com', appliance: 'Vaillant ecoTEC pro 28', lastService: addDays(t, -120) },
    { id: 'c11', name: 'Bournville Community Hall', kind: 'Commercial', address: '21 Linden Road', area: 'Bournville', postcode: 'B30 1JT', phone: '0121 496 0951', email: 'bookings@example.com', appliance: 'Potterton commercial boiler', lastService: addDays(t, -345) },
    { id: 'c12', name: 'James Whitfield', kind: 'Home', address: '6 Lode Lane', area: 'Solihull', postcode: 'B91 2AB', phone: '07700 900116', email: 'jw@example.com', appliance: 'Glow-worm Energy 30c', lastService: addDays(t, -60) },
    { id: 'c13', name: 'Ngozi Okonkwo', kind: 'Home', address: '19 Walmley Ash Road', area: 'Walmley', postcode: 'B76 1JA', phone: '07700 900287', email: 'ngozi.o@example.com', appliance: 'Worcester Greenstar 4000', lastService: addDays(t, -250) },
    { id: 'c14', name: 'Hillfield Veterinary Surgery', kind: 'Commercial', address: '88 Stratford Road', area: 'Shirley', postcode: 'B90 3LX', phone: '0121 496 0633', email: 'reception@example.com', appliance: 'Vaillant ecoTEC plus 438 system', lastService: addDays(t, -190), note: 'Surgery opens at 8.30. Use the side entrance so you don\u2019t walk through the waiting room.' },
    { id: 'c15', name: 'Tom and Becky Price', kind: 'Home', address: '5 Hagley Road', area: 'Halesowen', postcode: 'B63 4RG', phone: '07700 900775', email: 'prices@example.com', appliance: 'Ideal Vogue C32', lastService: addDays(t, -95) },
    { id: 'c16', name: 'Erdington Homes Ltd', kind: 'Landlord', address: '31 Orphanage Road', area: 'Erdington', postcode: 'B24 9HN', phone: '0121 496 0590', email: 'lettings@example.com', appliance: 'Baxi 600 Combi', lastService: addDays(t, -210), note: 'Tenant works nights. Morning visits only, after 10am.' },
  ]

  const prices: PriceItem[] = [
    { id: 'p1', name: 'Annual boiler service', unit: 'per boiler', price: 95, category: 'Servicing' },
    { id: 'p2', name: 'Breakdown call-out (first hour)', unit: 'per visit', price: 89, category: 'Repairs' },
    { id: 'p3', name: 'Labour', unit: 'per hour', price: 58, category: 'Labour' },
    { id: 'p4', name: 'Gas safety certificate (CP12)', unit: 'per property', price: 72, category: 'Certificates' },
    { id: 'p5', name: 'Double panel radiator 600 x 1000', unit: 'each', price: 128, category: 'Parts' },
    { id: 'p6', name: 'Thermostatic radiator valve', unit: 'each', price: 19, category: 'Parts' },
    { id: 'p7', name: 'Magnetic system filter', unit: 'each', price: 115, category: 'Parts' },
    { id: 'p8', name: 'Diverter valve', unit: 'each', price: 96, category: 'Parts' },
    { id: 'p9', name: 'Powerflush (up to 10 radiators)', unit: 'per system', price: 395, category: 'Servicing' },
    { id: 'p10', name: 'Combi boiler supply and fit', unit: 'per install', price: 2480, category: 'Installations' },
  ]

  let jn = 1040
  const J = (p: Omit<Job, 'id' | 'history' | 'created'> & { created?: string; history?: Job['history'] }): Job => ({
    id: `JOB-${++jn}`, created: p.created ?? addDays(t, -3),
    history: p.history ?? [{ when: p.created ?? addDays(t, -3), text: 'Job created from phone call' }], ...p,
  })

  const jobs: Job[] = [
    // finished, waiting for invoice
    J({ customerId: 'c5', type: 'Boiler breakdown', status: 'done', engineerId: 'e2', date: past(1), slot: 'AM', description: 'No heating in surgery 2. Replaced faulty diverter valve, tested and running.', parts: [{ name: 'Diverter valve', qty: 1 }], created: past(2) }),
    J({ customerId: 'c9', type: 'Annual boiler service', status: 'done', engineerId: 'e5', date: past(1), slot: 'PM', description: 'Annual service. Flue checked, pressure topped up.', parts: [], created: past(6) }),
    // invoiced, unpaid
    J({ customerId: 'c2', type: 'Leak repair', status: 'invoiced', engineerId: 'e3', date: past(12), slot: 'AM', description: 'Leak under kitchen sink and pressure loss. Joint remade.', parts: [], invoiceId: 'INV-2201', created: past(13) }),
    J({ customerId: 'c8', type: 'Annual boiler service', status: 'invoiced', engineerId: 'e2', date: past(6), slot: 'AM', description: 'Annual service before winter.', parts: [], invoiceId: 'INV-2203', created: past(10) }),
    // paid
    J({ customerId: 'c10', type: 'Radiator replacement', status: 'paid', engineerId: 'e4', date: past(9), slot: 'AM', description: 'Replaced two bedroom radiators and valves.', parts: [{ name: 'Double panel radiator 600 x 1000', qty: 2 }, { name: 'Thermostatic radiator valve', qty: 2 }], invoiceId: 'INV-2202', created: past(15) }),
    J({ customerId: 'c3', type: 'Gas safety certificate', status: 'paid', engineerId: 'e1', date: past(20), slot: 'AM', description: 'CP12 for 18 Tiverton Road, Selly Oak.', parts: [], invoiceId: 'INV-2199', created: past(25) }),
    J({ customerId: 'c7', type: 'Annual boiler service', status: 'paid', engineerId: 'e2', date: past(30), slot: 'PM', description: 'Annual service. All fine.', parts: [], invoiceId: 'INV-2195', created: past(34) }),
    // booked this week
    J({ customerId: 'c13', type: 'Annual boiler service', status: 'in_progress', engineerId: 'e1', date: days[0], slot: 'AM', description: 'Annual service. Customer has a dog, keep the side gate shut.', parts: [] }),
    J({ customerId: 'c14', type: 'Boiler breakdown', status: 'in_progress', engineerId: 'e3', date: days[0], slot: 'AM', description: 'No heating in the kennel room. Boiler locking out on ignition.', parts: [], created: t }),
    J({ customerId: 'c16', type: 'Gas safety certificate', status: 'booked', engineerId: 'e5', date: days[0], slot: 'AM', description: 'Annual CP12 for the ground floor flat. Tenant home after 10am.', parts: [] }),
    J({ customerId: 'c15', type: 'Radiator replacement', status: 'booked', engineerId: 'e4', date: days[0], slot: 'PM', description: 'Replace leaking radiator in the back bedroom with a double panel.', parts: [{ name: 'Double panel radiator 600 x 1000', qty: 1 }, { name: 'Thermostatic radiator valve', qty: 1 }] }),
    J({ customerId: 'c1', type: 'Annual boiler service', status: 'booked', engineerId: 'e2', date: days[0], slot: 'AM', description: 'Annual service, customer working from home.', parts: [] }),
    J({ customerId: 'c7', type: 'Boiler breakdown', status: 'in_progress', engineerId: 'e2', date: days[0], slot: 'PM', description: 'Boiler showing F28 fault, no hot water.', parts: [], created: past(1) }),
    J({ customerId: 'c6', type: 'Powerflush', status: 'booked', engineerId: 'e1', date: days[1], slot: 'AM', description: 'Cold spots on downstairs radiators. Powerflush and filter.', parts: [{ name: 'Magnetic system filter', qty: 1 }] }),
    J({ customerId: 'c12', type: 'Leak repair', status: 'booked', engineerId: 'e3', date: days[1], slot: 'PM', description: 'Drip from pressure relief pipe.', parts: [] }),
    J({ customerId: 'c3', type: 'Gas safety certificate', status: 'booked', engineerId: 'e1', date: days[2], slot: 'AM', description: 'CP12s for 3 properties in Selly Oak. Tenant access arranged.', parts: [] }),
    J({ customerId: 'c11', type: 'Annual boiler service', status: 'booked', engineerId: 'e4', date: days[2], slot: 'PM', description: 'Annual service. Hall is free after 1pm.', parts: [] }),
    J({ customerId: 'c4', type: 'Boiler installation', status: 'booked', engineerId: 'e5', date: days[3], slot: 'AM', description: 'Replace 14-year-old combi. Two-day job.', parts: [] }),
    // new, not yet booked
    J({ customerId: 'c4', type: 'Radiator replacement', status: 'new', description: 'Wants a quote to replace the landing radiator.', parts: [], created: t }),
    J({ customerId: 'c10', type: 'Boiler breakdown', status: 'new', description: 'Pressure keeps dropping. Can someone come this week?', parts: [], created: t }),
    J({ customerId: 'c1', type: 'Leak repair', status: 'new', description: 'Radiator valve in the hallway is dripping. Rang again this morning.', parts: [], created: t }),
  ]
  // give the finished/paid jobs a fuller history
  for (const j of jobs) {
    if (j.engineerId && j.date) j.history.push({ when: j.created, text: `Booked with ${engineers.find(e => e.id === j.engineerId)!.name} for ${fmtDate(j.date)} ${j.slot}` })
    if (['done', 'invoiced', 'paid'].includes(j.status)) j.history.push({ when: j.date!, text: 'Marked as finished on the engineer’s phone' })
  }

  const L = (id: string, qty: number): QuoteLine => { const p = prices.find(x => x.id === id)!; return { itemId: id, name: p.name, qty, price: p.price } }
  const invoices: Invoice[] = [
    { id: 'INV-2195', jobId: 'JOB-1047', customerId: 'c7', issued: past(30), due: addDays(past(30), 14), lines: [L('p1', 1)], status: 'paid', remindersSent: 0 },
    { id: 'INV-2199', jobId: 'JOB-1046', customerId: 'c3', issued: past(20), due: addDays(past(20), 14), lines: [L('p4', 1)], status: 'paid', remindersSent: 0 },
    { id: 'INV-2201', jobId: 'JOB-1043', customerId: 'c2', issued: past(12), due: addDays(past(12), 14), lines: [L('p2', 1), L('p3', 1)], status: 'unpaid', remindersSent: 1 },
    { id: 'INV-2202', jobId: 'JOB-1045', customerId: 'c10', issued: past(9), due: addDays(past(9), 14), lines: [L('p5', 2), L('p6', 2), L('p3', 3)], status: 'paid', remindersSent: 0 },
    { id: 'INV-2203', jobId: 'JOB-1044', customerId: 'c8', issued: past(6), due: addDays(past(6), 14), lines: [L('p1', 1)], status: 'unpaid', remindersSent: 0 },
  ]

  const certificates: Certificate[] = [
    { id: 'CP12-0318', jobId: 'JOB-1046', customerId: 'c3', type: 'Landlord gas safety record (CP12)', issued: past(20), expires: addDays(past(20), 365), engineerId: 'e1', appliances: ['Boiler, kitchen', 'Gas hob'], result: 'Pass' },
    { id: 'CP12-0291', jobId: 'JOB-0988', customerId: 'c3', type: 'Landlord gas safety record (CP12)', issued: addDays(t, -320), expires: addDays(t, 45), engineerId: 'e1', appliances: ['Boiler, airing cupboard', 'Gas fire, lounge'], result: 'Pass' },
    { id: 'CP12-0277', jobId: 'JOB-0961', customerId: 'c3', type: 'Landlord gas safety record (CP12)', issued: addDays(t, -350), expires: addDays(t, 15), engineerId: 'e4', appliances: ['Boiler, kitchen'], result: 'Pass' },
    { id: 'SVC-1180', jobId: 'JOB-1047', customerId: 'c7', type: 'Boiler service record', issued: past(30), expires: addDays(past(30), 365), engineerId: 'e2', appliances: ['Worcester Greenstar 25i combi'], result: 'Safe to use' },
    { id: 'SVC-1102', jobId: 'JOB-0915', customerId: 'c5', type: 'Commercial boiler service record', issued: addDays(t, -200), expires: addDays(t, 165), engineerId: 'e2', appliances: ['Baxi commercial boiler 1', 'Baxi commercial boiler 2'], result: 'Safe to use' },
  ]
  const certAddresses: Record<string, string> = { 'CP12-0318': '18 Tiverton Road, Selly Oak, B29 6BW', 'CP12-0291': '7 Heeley Road, Selly Oak, B29 6EJ', 'CP12-0277': '52 Dawlish Road, Selly Oak, B29 7AE' }
  certificates.forEach(c => { c.address = certAddresses[c.id] })

  const bills: SupplierBill[] = [
    { id: 'b1', supplier: 'Midland Heating Supplies', ref: 'MHS-88410', amount: 642.18, due: addDays(t, 3), status: 'due', note: 'Better price if parts are ordered before Thursday' },
    { id: 'b2', supplier: 'City Plumbing Merchants', ref: 'CPM-20931', amount: 1184.5, due: addDays(t, -4), status: 'overdue' },
    { id: 'b3', supplier: 'Midland Heating Supplies', ref: 'MHS-88102', amount: 318.4, due: addDays(t, -20), status: 'paid' },
    { id: 'b4', supplier: 'Westside Van Hire', ref: 'WVH-5521', amount: 420, due: addDays(t, 11), status: 'due' },
  ]

  const reminders: Reminder[] = customers
    .map(c => ({ customerId: c.id, due: addDays(c.lastService, 365) }))
    .filter(r => r.due <= addDays(t, 60))
    .map(r => {
      const daysLeft = (Date.parse(r.due) - Date.parse(t)) / DAY
      const sent = daysLeft <= 30
      return { ...r, status: sent ? 'sent' : 'scheduled', sentOn: sent ? addDays(r.due, -30) : undefined } as Reminder
    })
  const booked = new Set(jobs.filter(j => j.type === 'Annual boiler service' && (j.status === 'booked' || j.status === 'in_progress')).map(j => j.customerId))
  reminders.forEach(r => { if (booked.has(r.customerId)) r.status = 'booked' })

  const quotes: Quote[] = [
    { id: 'QUO-3107', customerId: 'c4', created: past(8), lines: [L('p10', 1), L('p7', 1)], status: 'accepted', priceListVersion: 'current', jobId: 'JOB-1058' },
    { id: 'QUO-3109', customerId: 'c6', created: past(5), lines: [L('p9', 1), L('p7', 1)], status: 'accepted', priceListVersion: 'current', jobId: 'JOB-1054' },
    { id: 'QUO-3111', customerId: 'c12', created: past(2), lines: [L('p5', 1), L('p6', 1), L('p3', 2)], status: 'sent', priceListVersion: 'current' },
  ]

  return {
    engineers, customers, jobs, prices, priceListUpdated: past(3), quotes, invoices, certificates, bills, reminders,
    counters: { job: jn, quote: 3111, invoice: 2203, cert: 330 },
  }
}

export const STATUS_LABEL: Record<JobStatus, string> = {
  new: 'New enquiry', booked: 'Booked', in_progress: 'In progress', done: 'Finished', invoiced: 'Invoiced', paid: 'Paid',
}
export const JOB_TYPES: JobType[] = ['Boiler breakdown', 'Annual boiler service', 'Gas safety certificate', 'Radiator replacement', 'Boiler installation', 'Powerflush', 'Leak repair']
