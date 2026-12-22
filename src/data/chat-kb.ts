export interface ChatLink {
  label: string;
  href: string;
}

export interface ChatAction {
  label: string;
  type: 'inquiry' | 'call';
  href?: string;
}

export interface ChatReply {
  id: string;
  text: string;
  links?: ChatLink[];
  actions?: ChatAction[];
  confidence: number;
}

interface KbEntry {
  id: string;
  keywords: Record<string, number>;
  phrases: Record<string, number>;
  reply: Omit<ChatReply, 'id' | 'confidence'>;
}

const SYNONYMS: Record<string, string> = {
  // Refunds & payments
  refund: 'refund',
  refunds: 'refund',
  // Remote / multi-state
  remote: 'remote',
  virtual: 'remote',
  online: 'remote',
  zoom: 'remote',
  multistate: 'remote',
  ny: 'remote',
  pa: 'remote',
  // Investments / crypto / rentals
  crypto: 'investments',
  bitcoin: 'investments',
  stock: 'investments',
  stocks: 'investments',
  brokerage: 'investments',
  dividend: 'investments',
  dividends: 'investments',
  rental: 'investments',
  rentals: 'investments',
  landlord: 'investments',
  '1099b': 'investments',
  // Bookkeeping & payroll
  quickbooks: 'bookkeeping',
  bookkeeping: 'bookkeeping',
  books: 'bookkeeping',
  payroll: 'bookkeeping',
  salestax: 'bookkeeping',
  w3: 'bookkeeping',
  // Extensions & estimated
  extend: 'extension',
  extension: 'extension',
  extensions: 'extension',
  quarterly: 'estimated',
  estimated: 'estimated',
  '1040es': 'estimated',
  // Prior year / amended
  unfiled: 'prior_year',
  amended: 'prior_year',
  amend: 'prior_year',
  '1040x': 'prior_year',
  // Pricing
  price: 'pricing',
  prices: 'pricing',
  cost: 'pricing',
  costs: 'pricing',
  fee: 'pricing',
  fees: 'pricing',
  rate: 'pricing',
  rates: 'pricing',
  quote: 'pricing',
  estimate: 'pricing',
  inquiry: 'contact',
  inquiries: 'contact',
  individual: 'services',
  family: 'services',
  personal: 'services',
  individuals: 'services',
  estimates: 'pricing',
  expensive: 'pricing',
  charge: 'pricing',
  charges: 'pricing',
  // Hours
  hour: 'hours',
  open: 'hours',
  opening: 'hours',
  close: 'hours',
  closing: 'hours',
  closed: 'hours',
  saturday: 'hours',
  saturdays: 'hours',
  weekend: 'hours',
  // Location
  address: 'location',
  direction: 'location',
  directions: 'location',
  parking: 'location',
  park: 'location',
  map: 'location',
  located: 'location',
  // Portal
  upload: 'portal',
  portal: 'portal',
  login: 'portal',
  logon: 'portal',
  signin: 'portal',
  password: 'portal',
  send: 'portal',
  // Checklist / documents
  document: 'documents',
  documents: 'documents',
  doc: 'documents',
  docs: 'documents',
  checklist: 'documents',
  bring: 'documents',
  paperwork: 'documents',
  papers: 'documents',
  forms: 'documents',
  w2: 'documents',
  // Deadlines
  deadline: 'deadlines',
  deadlines: 'deadlines',
  due: 'deadlines',
  april: 'deadlines',
  october: 'deadlines',
  march: 'deadlines',
  // IRS / Notices
  letter: 'notice',
  letters: 'notice',
  notice: 'notice',
  notices: 'notice',
  audit: 'notice',
  audits: 'notice',
  cp2000: 'notice',
  penalty: 'notice',
  // Retirees
  retiree: 'retiree',
  retirees: 'retiree',
  retired: 'retiree',
  retirement: 'retiree',
  pension: 'retiree',
  pensions: 'retiree',
  rmd: 'retiree',
  rmds: 'retiree',
  ira: 'retiree',
  medicare: 'retiree',
  // Business / 1099 / LLC / S-Corp
  '1099': 'business',
  contractor: 'business',
  contractors: 'business',
  llc: 'business',
  scorp: 'business',
  corp: 'business',
  corporate: 'business',
  partnership: 'business',
  // Trust / Estate
  trust: 'trust',
  trusts: 'trust',
  estate: 'trust',
  estates: 'trust',
  inheritance: 'trust',
  inherited: 'trust',
  fiduciary: 'trust',
  '1041': 'trust',
  probate: 'trust',
  // Nick / Firm
  nick: 'nick',
  botte: 'nick',
  founder: 'nick',
  rutgers: 'nick',
  owner: 'nick',
  background: 'nick',
  experience: 'nick',
  // Contact
  call: 'contact',
  phone: 'contact',
  email: 'contact',
  fax: 'contact',
  appointment: 'contact',
  consult: 'contact',
  consultation: 'contact',
  meeting: 'contact',
};

const KB_ENTRIES: KbEntry[] = [
  {
    id: 'pricing',
    keywords: {
      pricing: 9,
      much: 1.5,
      individual: 1.5,
      business: 1.5,
      bookkeeping: 1.5,
      return: 1,
      tax: 1,
    },
    phrases: {
      'how much': 5,
      'starting price': 5,
      'price range': 5,
    },
    reply: {
      text: 'Every situation is different. Contact the office to discuss your needs and request a personalized quote.',
      links: [
        { label: 'View all services', href: '/services/' },
        { label: 'FAQ', href: '/faq/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'hours',
    keywords: {
      hours: 8,
      office: 2,
      today: 1.5,
      weekday: 2,
      weekdays: 2,
      sunday: 2,
    },
    phrases: {
      'office hours': 6,
      'after hours': 4,
      'open on saturday': 5,
      'when are you open': 5,
    },
    reply: {
      text: 'Regular hours are Monday through Friday, 8:30 am to 4:30 pm Eastern. Additional availability by appointment only.',
      links: [{ label: 'Office & Hours', href: '/contact/' }],
      actions: [{ label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' }],
    },
  },
  {
    id: 'location',
    keywords: {
      location: 4.5,
      office: 2.5,
      toms: 2,
      river: 2,
      washington: 3,
      visit: 2,
      nj: 1,
    },
    phrases: {
      'where are you': 5,
      'where is the office': 6,
      'where is office': 6,
      'where is your office': 6,
      'where are you located': 6,
      'get directions': 5,
      'toms river': 3,
      '44 washington': 5,
    },
    reply: {
      text: 'Our office is at 44 Washington Street, Suite 106, Toms River, NJ 08753. Call the office if you need help finding the entrance or parking.',
      links: [{ label: 'Office & Directions', href: '/contact/' }],
      actions: [{ label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' }],
    },
  },
  {
    id: 'portal',
    keywords: {
      portal: 5,
      secure: 2,
      share: 1.5,
      file: 1.5,
      files: 1.5,
    },
    phrases: {
      'client portal': 6,
      'upload documents': 5,
      'send documents': 4,
      'how do i send': 4,
    },
    reply: {
      text: 'Call 732-281-2700 to ask how to share paperwork securely. Keep tax documents, bank details and Social Security numbers out of chat and email.',
      links: [
        { label: 'What to bring', href: '/what-to-bring/' },
        { label: 'Office & Contact', href: '/contact/' },
      ],
      actions: [
        { label: 'Start an inquiry', type: 'inquiry' },
        { label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' },
      ],
    },
  },
  {
    id: 'documents',
    keywords: {
      documents: 4.5,
      need: 1.5,
      prepare: 2,
      first: 1,
      meeting: 1.5,
      tax: 1,
    },
    phrases: {
      'what to bring': 6,
      'what should i bring': 6,
      'what do i need': 5,
      'tax checklist': 5,
    },
    reply: {
      text: 'Start with your prior-year return, photo ID and income forms such as W-2s and 1099s. The checklist can help you prepare for your visit.',
      links: [
        { label: 'Full What to Bring checklist', href: '/what-to-bring/' },
        { label: 'Individuals & Families', href: '/services/individuals/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'deadlines',
    keywords: {
      deadlines: 4.5,
      file: 1.5,
      filing: 1.5,
      late: 2.5,
      season: 1.5,
      '15': 2,
    },
    phrases: {
      'tax deadlines': 6,
      'april 15': 5,
      'march 15': 5,
      'october 15': 5,
      'file an extension': 5,
    },
    reply: {
      text: 'Filing dates depend on the return and tax year. Please confirm your deadline with the office or the tax agency.',
      links: [
        { label: 'Tax resources', href: '/resources/' },
        { label: 'FAQ', href: '/faq/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'notice',
    keywords: {
      notice: 5,
      nj: 1.5,
      state: 1.5,
      division: 2,
      taxation: 2,
      owe: 2,
      owed: 2,
      back: 1.5,
      amended: 2.5,
      amend: 2.5,
    },
    phrases: {
      'irs notice': 6,
      'irs/nj notice': 6,
      'irs letter': 6,
      'nj notice': 6,
      'tax notice': 5,
      'got a letter': 5,
    },
    reply: {
      text: 'Call the office about your letter, especially if there’s a response deadline. Please keep personal details and notice numbers out of this chat.',
      links: [
        { label: 'Tax notice guide', href: '/services/tax-notices/' },
        { label: 'Tax Resources', href: '/resources/' },
        { label: 'Individuals & Families', href: '/services/individuals/' },
      ],
      actions: [
        { label: 'Start an inquiry', type: 'inquiry' },
        { label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' },
      ],
    },
  },
  {
    id: 'retiree',
    keywords: {
      retiree: 5,
      social: 2.5,
      security: 2.5,
      senior: 3,
      seniors: 3,
      freeze: 2.5,
      anchor: 2.5,
      staynj: 2.5,
    },
    phrases: {
      'social security': 5,
      'nj pension': 5,
      'senior freeze': 5,
      'required minimum': 5,
    },
    reply: {
      text: 'For retirement income questions, the document checklist and retirement guide are good places to start. Call the office about your situation.',
      links: [
        { label: 'Retirement guide', href: '/services/retirees/' },
        { label: 'Individuals & Families', href: '/services/individuals/' },
        { label: 'What to bring', href: '/what-to-bring/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'business',
    keywords: {
      business: 7,
      small: 1.5,
      company: 2,
      self: 1.5,
      employed: 1.5,
      schedule: 1.5,
      quarterly: 2,
      sales: 1.5,
    },
    phrases: {
      'small business': 8,
      'small businesses': 8,
      'self employed': 4,
      's corp': 5,
      's-corp': 5,
      '1099': 4,
      'new llc': 5,
    },
    reply: {
      text: 'Business services include tax preparation, bookkeeping, payroll and sales tax. Contact the office to discuss what your business needs.',
      links: [
        { label: 'Business Services', href: '/services/business/' },
        { label: 'All Services', href: '/services/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'trust',
    keywords: {
      trust: 5,
      k1: 3,
      'k-1': 3,
      beneficiary: 3.5,
      executor: 3.5,
      will: 2,
    },
    phrases: {
      'trusts & estates': 6,
      'trusts and estates': 6,
      'estate return': 5,
      'form 1041': 5,
    },
    reply: {
      text: 'Botte CPA prepares fiduciary income tax returns for trusts and estates, as well as New Jersey inheritance tax returns.',
      links: [
        { label: 'Trusts & Estates', href: '/services/trusts-estates/' },
        { label: 'What to bring', href: '/what-to-bring/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'services',
    keywords: {
      services: 4.5,
      service: 4,
      offer: 2.5,
      help: 1.5,
      do: 1,
      prepare: 2,
      cpa: 1.5,
    },
    phrases: {
      'what services': 5,
      'what do you do': 5,
      'all services': 5,
    },
    reply: {
      text: 'Botte CPA prepares tax returns for individuals, businesses, trusts and estates. Business services also include bookkeeping, payroll and sales tax.',
      links: [
        { label: 'All Services', href: '/services/' },
        { label: 'Individuals', href: '/services/individuals/' },
        { label: 'Businesses', href: '/services/business/' },
        { label: 'Trusts & Estates', href: '/services/trusts-estates/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'nick',
    keywords: {
      nick: 5,
      who: 2,
      about: 2,
      firm: 2.5,
      transition: 3,
      years: 1.5,
    },
    phrases: {
      'meet nick': 6,
      'corporate finance': 6,
      'who is nick': 6,
      'about the firm': 5,
    },
    reply: {
      text: 'Nicholas Botte Jr. is the founder and owner of Botte CPA, LLC. He is a New Jersey CPA and Rutgers Business School graduate with experience in public accounting and corporate finance.',
      links: [
        { label: 'Meet Nick', href: '/about/' },
        { label: 'Office & Hours', href: '/contact/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'contact',
    keywords: {
      contact: 7,
      reach: 3,
      talk: 2.5,
      speak: 2.5,
      new: 1.5,
      client: 2,
      clients: 2,
      accepting: 3,
    },
    phrases: {
      'accepting new clients': 5,
      'how do i contact': 5,
      'schedule an appointment': 5,
      'book an appointment': 5,
    },
    reply: {
      text: 'Call 732-281-2700 to ask about availability or appointments.\nEmail nick@bottecpa.com for general questions only.\nFax 732-281-2702',
      links: [{ label: 'Office & Contact', href: '/contact/' }],
      actions: [
        { label: 'Start an inquiry', type: 'inquiry' },
        { label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' },
      ],
    },
  },
  {
    id: 'payments',
    keywords: { payment: 5, pay: 5 },
    phrases: { 'tax payment': 6, 'payment links': 6 },
    reply: {
      text: 'For federal and New Jersey tax payments, use the official links on the Resources page. For an office invoice, call 732-281-2700.',
      links: [{ label: 'Official payment links', href: '/resources/' }],
    },
  },
  {
    id: 'refund',
    keywords: { refund: 5, check: 1.5, track: 2, direct: 1.5, deposit: 1.5 },
    phrases: { 'where is my refund': 7, 'wheres my refund': 7, 'refund status': 6, 'check my refund': 6 },
    reply: {
      text: 'The Resources page links directly to the IRS and New Jersey refund trackers. Use those official sites to enter any personal information.',
      links: [{ label: 'Tax Resources & Refund Links', href: '/resources/' }],
    },
  },
  {
    id: 'remote',
    keywords: { remote: 5, person: 2, office: 1, out: 1, state: 2, multistate: 5 },
    phrases: { 'out of state': 5, 'in person': 4, 'work remotely': 5, 'multi state': 5, 'new york': 4 },
    reply: {
      text: 'Please call the office to ask about remote appointments or returns involving multiple states.',
      links: [
        { label: 'Individuals & Families', href: '/services/individuals/' },
        { label: 'Office & Contact', href: '/contact/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'investments',
    keywords: { investments: 5, capital: 2.5, gains: 2.5, property: 2, schedule: 1.5 },
    phrases: { 'capital gains': 5, 'rental property': 6, 'stock sales': 5, 'real estate': 4 },
    reply: {
      text: 'Call the office to discuss your investment or rental income records. The checklist covers common income documents.',
      links: [
        { label: 'Individuals & Families', href: '/services/individuals/' },
        { label: 'What to Bring', href: '/what-to-bring/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'bookkeeping',
    keywords: { bookkeeping: 5, cleanup: 3, monthly: 2, quarterly: 1.5, reconcile: 3 },
    phrases: { 'sales tax': 5, 'monthly bookkeeping': 6, 'quickbooks cleanup': 6, 'run payroll': 5 },
    reply: {
      text: 'Botte CPA offers business bookkeeping, payroll and sales tax services. Contact the office to discuss the work and timing you need.',
      links: [
        { label: 'Business Services', href: '/services/business/' },
        { label: 'Contractors & Trades', href: '/services/contractors/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'extension',
    keywords: { extension: 6, extend: 5, late: 2 },
    phrases: { 'file an extension': 7, 'tax extension': 6, 'more time': 4 },
    reply: {
      text: 'Please call the office to check which filing and payment deadlines apply to your return.',
      links: [
        { label: 'FAQ', href: '/faq/' },
        { label: 'Resources & Payment Links', href: '/resources/' },
      ],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'estimated',
    keywords: { estimated: 5, '1040es': 5, voucher: 3, vouchers: 3 },
    phrases: { 'quarterly taxes': 6, 'estimated tax': 6, 'estimated payments': 6 },
    reply: {
      text: 'Find the official federal and New Jersey payment links on the Resources page. Call the office with questions about payment amounts or timing.',
      links: [{ label: 'Payment links', href: '/resources/' }],
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
  {
    id: 'prior_year',
    keywords: { prior_year: 5, years: 2, missed: 3, catch: 2, behind: 3 },
    phrases: { 'back taxes': 6, 'prior year': 5, 'unfiled returns': 6, 'amended return': 6, 'havent filed': 5 },
    reply: {
      text: 'Please call the office about a prior-year or amended return. Keep personal tax details out of the chat.',
      links: [{ label: 'IRS & NJ Tax Notices', href: '/services/tax-notices/' }],
      actions: [
        { label: 'Start an inquiry', type: 'inquiry' },
        { label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' },
      ],
    },
  },
  {
    id: 'turnaround',
    keywords: { turnaround: 5, long: 2, fast: 2, soon: 2, days: 2, weeks: 2 },
    phrases: { 'how long': 5, 'how soon': 4, 'turnaround time': 6 },
    reply: {
      text: 'Call 732-281-2700 to check timing or ask about the status of your return.',
      actions: [
        { label: 'Start an inquiry', type: 'inquiry' },
        { label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' },
      ],
    },
  },
  {
    id: 'greeting',
    keywords: {
      hi: 4,
      hello: 4,
      hey: 4,
      morning: 2,
      afternoon: 2,
      evening: 2,
    },
    phrases: {
      'good morning': 5,
      'good afternoon': 5,
    },
    reply: {
      text: 'Hello! I can help you find services, directions, office hours or the document checklist.',
      links: [
        { label: 'Services', href: '/services/' },
        { label: 'Office & Hours', href: '/contact/' },
      ],
    },
  },
  {
    id: 'thanks',
    keywords: {
      thanks: 5,
      thank: 5,
      appreciate: 4,
      helpful: 3,
    },
    phrases: {
      'thank you': 6,
    },
    reply: {
      text: 'You’re welcome. Please call 732-281-2700 if you need to speak with the office.',
      actions: [{ label: 'Start an inquiry', type: 'inquiry' }],
    },
  },
];

const UNKNOWN_FALLBACK: ChatReply = {
  id: 'unknown',
  text: 'I can help you find office information, services or the document checklist. For personal tax questions, please call 732-281-2700.',
  links: [
    { label: 'All Services', href: '/services/' },
    { label: 'FAQ', href: '/faq/' },
  ],
  actions: [
    { label: 'Start an inquiry', type: 'inquiry' },
    { label: 'Call 732-281-2700', type: 'call', href: 'tel:+17322812700' },
  ],
  confidence: 0,
};

const SCORE_THRESHOLD = 3.5;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'was', 'were', 'been', 'have', 'has', 'had',
  'that', 'this', 'these', 'those', 'there', 'here', 'where', 'when', 'what',
  'which', 'who', 'whom', 'whose', 'why', 'how', 'many', 'much', 'some', 'any',
  'all', 'can', 'could', 'would', 'should', 'will', 'just', 'like', 'very',
  'really', 'your', 'you', 'they', 'them', 'their', 'with', 'from', 'into',
  'about', 'over', 'under', 'more', 'most', 'other', 'than', 'then', 'also',
  'only', 'even', 'well', 'make', 'take', 'know', 'want', 'need', 'give',
]);

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/s-corp/g, 'scorp')
    .replace(/c-corp/g, 'ccorp')
    .replace(/1040-es/g, '1040es')
    .replace(/1040-x/g, '1040x')
    .replace(/1099-b/g, '1099b')
    .replace(/w-2/g, 'w2')
    .replace(/[^a-z0-9/\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

function maxEditsFor(word: string): number {
  if (word.length >= 7) return 2;
  if (word.length >= 4) return 1;
  return 0;
}

const ALL_KNOWN_WORDS = Array.from(
  new Set([
    ...Object.keys(SYNONYMS),
    ...KB_ENTRIES.flatMap(entry => Object.keys(entry.keywords)),
  ])
);

function resolveFuzzyWord(token: string): string | null {
  if (STOPWORDS.has(token)) return null;
  const maxDist = maxEditsFor(token);
  if (maxDist === 0) return null;
  let bestWord: string | null = null;
  let bestDist = maxDist + 1;
  for (const candidate of ALL_KNOWN_WORDS) {
    if (STOPWORDS.has(candidate)) continue;
    if (Math.abs(candidate.length - token.length) > maxDist) continue;
    const dist = damerauLevenshtein(token, candidate);
    if (dist > 0 && dist < bestDist) {
      bestDist = dist;
      bestWord = candidate;
      if (dist === 1) break;
    }
  }
  return bestWord;
}

function isGibberish(normalized: string): boolean {
  if (/(.)\1{3,}/.test(normalized)) return true;
  const words = normalized.split(' ').filter(w => /^[a-z]+$/.test(w));
  if (words.length > 0 && words.every(w => w.length >= 5 && !/[aeiouy]/.test(w))) {
    return true;
  }
  return false;
}

function tokenize(normalized: string): { exact: Set<string>; fuzzy: Set<string> } {
  const exact = new Set<string>();
  const fuzzy = new Set<string>();
  if (!normalized) return { exact, fuzzy };

  const rawTokens = normalized.split(' ').filter(Boolean);
  for (const token of rawTokens) {
    exact.add(token);
    if (SYNONYMS[token]) exact.add(SYNONYMS[token]);

    const stem = token.length > 4 && token.endsWith('s') ? token.slice(0, -1) : '';
    if (stem) {
      exact.add(stem);
      if (SYNONYMS[stem]) exact.add(SYNONYMS[stem]);
    }

    if (!SYNONYMS[token]) {
      const approx = resolveFuzzyWord(token);
      if (approx) {
        fuzzy.add(approx);
        if (SYNONYMS[approx]) fuzzy.add(SYNONYMS[approx]);
      }
    }
  }
  return { exact, fuzzy };
}

export function matchChatIntent(query: string): ChatReply {
  const normalized = normalizeText(query);
  if (!normalized || isGibberish(normalized)) return UNKNOWN_FALLBACK;
  if (/\b(do i qualify|am i eligible|should i file|how much (tax|do i owe|will i owe)|can i deduct|what can i deduct)\b/.test(normalized)) {
    return {
      ...UNKNOWN_FALLBACK,
      text: 'I can answer general office questions only. Call 732-281-2700 to discuss your individual tax situation.',
    };
  }

  const { exact, fuzzy } = tokenize(normalized);
  let bestEntry: KbEntry | null = null;
  let bestScore = 0;

  for (const entry of KB_ENTRIES) {
    let score = 0;

    for (const token of exact) {
      if (entry.keywords[token]) score += entry.keywords[token];
    }
    for (const token of fuzzy) {
      if (!exact.has(token) && entry.keywords[token]) {
        score += entry.keywords[token] * 0.85;
      }
    }

    for (const [phrase, weight] of Object.entries(entry.phrases)) {
      if (normalized.includes(phrase)) {
        score += weight;
      } else {
        const phraseWords = phrase.split(' ');
        if (phraseWords.length > 1 && phraseWords.every(w => exact.has(w) || fuzzy.has(w))) {
          score += weight * 0.75;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (!bestEntry || bestScore < SCORE_THRESHOLD) {
    return UNKNOWN_FALLBACK;
  }

  return {
    id: bestEntry.id,
    ...bestEntry.reply,
    confidence: bestScore,
  };
}

export const QUICK_REPLIES = [
  'Office hours',
  'What to bring',
  'Services',
  'Get directions',
  'Contact the office',
  'Start an inquiry',
];
