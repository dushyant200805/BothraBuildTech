// Single source of truth for company contact details and external links.
// Every value here must be confirmed by Bothra Buildtech before launch.
export const site = {
  name: 'Bothra Buildtech',
  email: 'contact@bothrabuildtech.com',
  phone: { display: '+91 141 237 8900', href: 'tel:+911412378900' },
  offices: [
    { title: 'Jaipur (HQ)', lines: ['Bothra Tower, M.I. Road,', '4th Floor, C-Scheme,', 'Jaipur, Rajasthan 302001'] },
    { title: 'Corporate Office', lines: ['Bothra House, Civil Lines,', 'Near High Court Circle,', 'Jodhpur, Rajasthan 342001'] },
  ],
  // Set an official profile URL to show its icon in the footer. Empty values are hidden.
  social: {
    facebook: '',
    instagram: '',
    linkedin: '',
    youtube: '',
  },
  // POST endpoint that accepts JSON { email } (e.g. Formspree, Mailchimp, a serverless function).
  // When empty, the newsletter form prepares an email to the contact address instead.
  newsletterEndpoint: '',
}

export function buildMailto(subject, body = '') {
  const params = new URLSearchParams({ subject, body }).toString().replaceAll('+', '%20')
  return `mailto:${site.email}?${params}`
}
