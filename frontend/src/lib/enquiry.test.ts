import { describe, expect, it } from 'vitest';
import { getEnquiryLink } from './enquiry';

describe('getEnquiryLink', () => {
  it('opens WhatsApp with a digits-only number and an encoded greeting', () => {
    const link = getEnquiryLink('+00 (000) 000-0000');
    expect(link.href).toMatch(/^https:\/\/wa\.me\/000000000000\?text=Hello%20Sri%20Kumaran/);
    expect(link).toMatchObject({ external: true, label: 'Enquire on WhatsApp' });
  });

  it.each([null, '', '12345', 'call us'])('leads to the contact page when the number is %s', (number) => {
    expect(getEnquiryLink(number)).toEqual({ href: '/contact', label: 'Contact us', external: false });
  });
});
