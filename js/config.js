// Everything the print house is likely to change lives here.

export const CONFIG = {
  // Set to a URL that accepts multipart/form-data POSTs to make the quote form live.
  // While empty, the form ends in an honest demonstration state and sends nothing.
  quoteEndpoint: '',
  // Same idea for the newsletter. Receives { email } as form data.
  newsletterEndpoint: '',
  files: { types: ['pdf', 'png', 'jpg', 'jpeg', 'tif', 'tiff', 'svg'], maxMB: 50 },
};

// Artwork figures shown in the guide. Replace with the real production specification.
export const ARTWORK = {
  bleed: '3 mm on every side',
  safe: '4 to 5 mm inside the trim line',
  resolution: '300 ppi at final size',
  resolutionLarge: '100 to 150 ppi can be enough for a banner seen from a few metres away',
};

const STOCK = {
  card: ['Uncoated board', 'Silk coated board', 'Textured board', 'Recycled board'],
  sheet: ['Uncoated paper', 'Silk coated paper', 'Gloss coated paper', 'Recycled paper'],
  big: ['PVC banner', 'Fabric', 'Mesh', 'Rigid board'],
  label: ['Paper label', 'White film', 'Clear film'],
  pack: ['Folding boxboard', 'Kraft board', 'Corrugated board'],
};
const FLAT = ['Matte lamination', 'Gloss lamination'];
const SPECIAL = ['Embossing', 'Foil stamping', 'Spot UV', 'Die cutting'];

// sizes: [label, width mm, height mm]. draw: how the ticket sketches the piece.
export const PRODUCTS = {
  cards: { name: 'Business cards', one: 'business cards', draw: 'flat', color: 'red', types: ['Standard', 'Folded', 'Square'], sizes: [['85 × 55 mm', 85, 55], ['90 × 50 mm', 90, 50], ['65 × 65 mm', 65, 65]], qty: 250, sides: true, stock: STOCK.card, finish: [...FLAT, ...SPECIAL] },
  flyers: { name: 'Flyers', one: 'flyers', draw: 'flat', color: 'cobalt', types: ['Single sheet', 'Leaflet'], sizes: [['A6', 105, 148], ['DL', 99, 210], ['A5', 148, 210], ['A4', 210, 297]], qty: 500, sides: true, stock: STOCK.sheet, finish: FLAT },
  brochures: { name: 'Brochures', one: 'brochures', draw: 'fold', color: 'yellow', types: ['Half fold', 'Roll fold', 'Concertina fold', 'Gate fold'], sizes: [['DL folded', 99, 210], ['A5 folded', 148, 210], ['A4 folded', 210, 297]], qty: 500, panels: true, stock: STOCK.sheet, finish: [...FLAT, 'Spot UV', 'Die cutting'] },
  posters: { name: 'Posters', one: 'posters', draw: 'flat', color: 'red', types: ['Indoor', 'Outdoor'], sizes: [['A3', 297, 420], ['A2', 420, 594], ['A1', 594, 841], ['A0', 841, 1189]], qty: 50, sides: false, stock: STOCK.sheet, finish: FLAT },
  banners: { name: 'Banners', one: 'banners', draw: 'flat', color: 'yellow', types: ['Hanging banner', 'Roll-up banner', 'Backdrop', 'Outdoor banner'], sizes: [['850 × 2000 mm', 850, 2000], ['2000 × 1000 mm', 2000, 1000], ['3000 × 2000 mm', 3000, 2000]], qty: 1, sides: true, stock: STOCK.big, finish: ['Hemmed edges', 'Eyelets', 'Pole pockets'] },
  stickers: { name: 'Stickers', one: 'stickers', draw: 'round', color: 'red', types: ['Cut to shape', 'Sticker sheet', 'Square or rectangle'], sizes: [['50 × 50 mm', 50, 50], ['75 × 75 mm', 75, 75], ['100 × 100 mm', 100, 100]], qty: 250, sides: false, stock: STOCK.label, finish: [...FLAT, 'Die cutting'] },
  labels: { name: 'Labels', one: 'labels', draw: 'flat', color: 'cobalt', types: ['On a roll', 'On sheets', 'Wraparound'], sizes: [['50 × 30 mm', 50, 30], ['70 × 100 mm', 70, 100], ['100 × 150 mm', 100, 150]], qty: 500, sides: false, stock: STOCK.label, finish: [...FLAT, 'Foil stamping', 'Embossing'] },
  packaging: { name: 'Packaging', one: 'packaging', draw: 'box', color: 'yellow', types: ['Product box', 'Sleeve', 'Custom packaging'], sizes: [['Small, 80 × 120 mm face', 80, 120], ['Medium, 120 × 180 mm face', 120, 180], ['Large, 200 × 280 mm face', 200, 280]], qty: 250, sides: false, stock: STOCK.pack, finish: [...FLAT, ...SPECIAL] },
  booklets: { name: 'Magazines / booklets', one: 'a booklet', draw: 'book', color: 'cobalt', types: ['Magazine', 'Booklet', 'Report', 'Manual', 'Programme'], sizes: [['A6', 105, 148], ['A5', 148, 210], ['A4', 210, 297]], qty: 100, pages: true, stock: STOCK.sheet, finish: ['Stapled', 'Glued spine', 'Wire bound', 'Sewn', ...FLAT] },
  invitations: { name: 'Invitations', one: 'invitations', draw: 'flat', color: 'red', types: ['Single card', 'Folded card', 'Set with envelope'], sizes: [['A6', 105, 148], ['A5', 148, 210], ['148 × 148 mm', 148, 148]], qty: 50, sides: true, stock: STOCK.card, finish: SPECIAL },
  other: { name: 'Other', one: 'your project', draw: 'flat', color: 'grey', describe: true, sizes: [['A4', 210, 297], ['A3', 297, 420]], qty: 100, sides: true, stock: [...STOCK.sheet, 'Board'], finish: [...FLAT, ...SPECIAL] },
};

export const COLOURS = ['Full colour', 'Black only', 'One or two spot colours', 'Full colour plus a spot colour', 'Not sure yet'];

// [label, width mm, height mm, colour, copies on the sheet]
export const INDUSTRIES = [
  { name: 'Corporate and professional services', text: 'Business cards, stationery, reports and company profiles.', items: [['Report', 210, 297, 'ink', 1], ['Letterhead', 210, 297, 'white', 1], ['Envelope', 220, 110, 'red', 1], ['Card', 85, 55, 'cobalt', 6]] },
  { name: 'Retail and e-commerce', text: 'Product labels, promotional posters, packaging and in-store signage.', items: [['Poster', 297, 420, 'red', 1], ['Shelf card', 148, 105, 'ink', 2], ['Swing tag', 55, 90, 'cobalt', 4], ['Label', 70, 50, 'white', 5]] },
  { name: 'Food and hospitality', text: 'Menus, takeaway packaging, table cards and promotional flyers.', items: [['Menu', 210, 297, 'cobalt', 1], ['Sleeve', 300, 90, 'ink', 2], ['Table card', 105, 148, 'red', 2], ['Flyer', 99, 210, 'white', 1], ['Loyalty', 85, 55, 'red', 2]] },
  { name: 'Education', text: 'Certificates, booklets, learning materials and institutional publications.', items: [['Certificate', 297, 210, 'white', 1], ['Prospectus', 210, 297, 'cobalt', 1], ['Booklet', 148, 210, 'red', 1], ['Flash card', 74, 105, 'ink', 4]] },
  { name: 'Events and entertainment', text: 'Invitations, banners, backdrops and event programmes. Large pieces are printed separately.', items: [['Poster', 297, 420, 'cobalt', 1], ['Programme', 148, 210, 'red', 1], ['Invitation', 105, 148, 'ink', 1], ['Ticket', 150, 60, 'white', 3], ['Pass', 86, 120, 'red', 1]] },
  { name: 'Real estate', text: 'Property brochures, window cards, sale boards and direct mail.', items: [['Brochure', 210, 297, 'ink', 1], ['Window card', 297, 210, 'white', 1], ['Mailer', 210, 99, 'red', 2], ['Card', 85, 55, 'cobalt', 3]] },
  { name: 'Healthcare', text: 'Appointment cards, patient leaflets, forms and wayfinding signs.', items: [['Form', 210, 297, 'white', 1], ['Leaflet', 99, 210, 'cobalt', 2], ['Sign', 200, 140, 'red', 1], ['Appointment', 85, 55, 'ink', 4]] },
  { name: 'Manufacturing', text: 'Manuals, product labels, cartons, data sheets and safety signs.', items: [['Manual', 148, 210, 'cobalt', 1], ['Data sheet', 210, 297, 'white', 1], ['Safety sign', 200, 200, 'red', 1], ['Label', 100, 60, 'ink', 5]] },
];
