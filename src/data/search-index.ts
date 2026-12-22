import { questions } from './faq';

export interface SearchItem {
  title: string;
  url: string;
  category: string;
  summary: string;
  keywords: string[];
}

export const SEARCH_ITEMS: SearchItem[] = [
  {
    title: 'Start an inquiry', url: '/#inquiry', category: 'Contact',
    summary: 'Choose a service and how you’d like the office to contact you.',
    keywords: ['get started', 'inquire', 'callback', 'call me', 'message']
  },
  {
    title: 'Office hours & directions', url: '/contact/', category: 'Contact',
    summary: '44 Washington Street, Suite 106, Toms River, NJ. Call 732-281-2700. Additional availability by appointment only.',
    keywords: ['open', 'closed', 'phone number', 'location', 'address', 'map', 'visit', 'fax', 'email', 'contact', 'office hours', 'after hours', 'additional availability']
  },
  {
    title: 'Document checklist', url: '/what-to-bring/', category: 'FAQ',
    summary: 'Gather and print the records you need for your tax appointment.',
    keywords: ['what to bring', 'tax documents', 'forms', 'records', 'w-2', 'w2', '1099', 'k-1', 'paperwork', 'check list']
  },
  {
    title: 'Individual & family taxes', url: '/#individuals', category: 'Services',
    summary: 'Federal and state returns for individuals and families.',
    keywords: ['personal tax', 'family taxes', '1040', 'retirement', 'pension', 'investment', 'self-employment', 'income tax preparation']
  },
  {
    title: 'Small businesses', url: '/#business', category: 'Services',
    summary: 'Business tax preparation, bookkeeping, payroll and sales tax.',
    keywords: ['accounting', 'business returns', 'books', 'small business']
  },
  {
    title: 'Trusts & estates', url: '/#estates', category: 'Services',
    summary: 'Fiduciary income tax returns and New Jersey inheritance tax.',
    keywords: ['estate', 'trust', 'executor', 'beneficiary', '1041']
  },
  {
    title: 'Meet Nicholas Botte Jr., CPA', url: '/about/', category: 'About',
    summary: 'Meet the founder and owner of Botte CPA, LLC, a New Jersey CPA with experience in public accounting and corporate finance.',
    keywords: ['nick', 'owner', 'founder', 'rutgers', 'advisory', 'credentials', 'accountant', 'bio']
  },
  {
    title: 'Frequently asked questions', url: '/faq/', category: 'FAQ',
    summary: 'Appointments, remote service, fees and sharing records.',
    keywords: ['faq', 'help', 'questions']
  },
  ...questions.map(({id, question, answer, keywords}) => ({
    title: question, url: '/faq/#' + id, category: 'FAQ', summary: answer, keywords
  })),
  {title: 'Privacy policy', url: '/privacy/', category: 'Website', summary: 'How the site handles your information.', keywords: ['data']},
  {title: 'Website disclaimer', url: '/disclaimer/', category: 'Website', summary: 'About this website and the inquiry form.', keywords: ['terms']},
];
