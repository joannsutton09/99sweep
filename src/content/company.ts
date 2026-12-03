/** Company facts supplied by the owner (Nov 27, 2026, t163u). One source for schema, Impressum, Contact and the media kit. */
export const MK_COMPANY = {
  foundedYear: '2020',
  employees: { min: 10, max: 100 },
  phoneDisplay: '+1 (741) 453-7636',
  phoneE164: '+1-741-453-7636',
  phoneHref: 'tel:+17414537636',
  address: {
    street: '14 Crestwood Rd',
    city: 'Morristown',
    state: 'New Jersey',
    stateCode: 'NJ',
    postalCode: '07960',
    country: 'United States',
    countryCode: 'US',
  },
} as const;

export const MK_ADDRESS_LINE = `${MK_COMPANY.address.street}, ${MK_COMPANY.address.city}, ${MK_COMPANY.address.stateCode} ${MK_COMPANY.address.postalCode}, ${MK_COMPANY.address.country}`;
