#!/usr/bin/env node
// Builds The Rye Counter's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_ryecounter_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-ryecounter-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54971';
process.env.RTE_HARNESS_POSTGREST_PORT = '54972';
process.env.RTE_HARNESS_AUTH_PORT = '54973';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@ryecounter.example', password: 'ryecounter-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5730', gatewayPort: 54971, postgrestPort: 54972, authPort: 54973 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'The Rye Counter', phone: '+12165550148', email: 'hello@ryecounter.example',
      addressLine1: '2214 Lorain Yard', locality: 'Cleveland', region: 'OH', postcode: '44113', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/New_York',
      pickupEnabled: true, pickupPrepMinutes: 12, deliveryEnabled: true, deliveryPrepMinutes: 40,
      // Office trays are ordered days ahead: scheduled orders up to five days out.
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 5, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 80000, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // A daytime deli: breakfast to mid-afternoon on weekdays, shorter at the weekend.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(1, '07:00', '16:00'), P(2, '07:00', '16:00'), P(3, '07:00', '16:00'), P(4, '07:00', '16:00'), P(5, '07:00', '17:00'), P(6, '08:00', '16:00'), P(7, '09:00', '15:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real deli sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Ohio City', fee: 299, minimum: 1500, freeOver: 4500, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Detroit-Shoreway', fee: 399, minimum: 2000, active: true, postcodes: [{ postcode: '44102' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Downtown', fee: 499, minimum: 2500, active: true, postcodes: [{ postcode: '44114' }, { postcode: '44115' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Lakewood', fee: 599, minimum: 3500, active: false, postcodes: [{ postcode: '44107' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    'A dozen black and white cookies': ['gluten', 'eggs', 'soybeans', 'milk'],
    'Barbecue': ['soybeans'],
    'Celery soda': ['celery'],
    'Challah': ['gluten', 'eggs'],
    'Cup of matzo ball soup': ['gluten', 'eggs', 'celery'],
    'Fried egg': ['eggs'],
    'Half rye, half challah': ['gluten', 'eggs', 'sesame'],
    'Honey mustard': ['mustard'],
    'Hot barbecue': ['soybeans'],
    'Marble rye': ['gluten'],
    'Mixed breads': ['gluten', 'eggs', 'sesame'],
    'Muenster': ['milk'],
    'Oat milk': ['gluten'],
    'One potato latke': ['gluten', 'eggs'],
    'Potato salad': ['eggs', 'celery', 'mustard'],
    'Potato salad, cup': ['eggs', 'celery', 'mustard'],
    'Provolone': ['milk'],
    'Pumpernickel': ['gluten'],
    'Russian dressing': ['eggs', 'mustard'],
    'Seeded rye': ['gluten', 'sesame'],
    'Sour cream': ['milk'],
    'Spicy brown': ['mustard'],
    'Swiss': ['milk'],
    'Whole milk': ['milk'],
    'Yellow': ['mustard'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const bread = await group({ name: 'Bread', description: 'Gluten-free bread is sliced on the same board.', min: 1, max: 1, options: [o('Seeded rye', 0, true), o('Marble rye'), o('Pumpernickel'), o('Challah'), o('Gluten-free bread', 150)] });
  const mustard = await group({ name: 'Mustard', min: 1, max: 1, options: [o('Spicy brown', 0, true), o('Yellow'), o('Honey mustard'), o('No mustard')] });
  const cheese = await group({ name: 'Cheese', min: 0, max: 1, options: [o('Swiss', 100), o('Provolone', 100), o('Muenster', 100)] });
  const pileOn = await group({ name: 'Pile it on', description: 'Up to four.', min: 0, max: 4, options: [o('Extra meat, 2 oz', 400), o('Coleslaw on it', 75), o('Sauerkraut', 75), o('Russian dressing', 50), o('Grilled onions', 75), o('Pickled peppers', 75), o('Fried egg', 175)] });
  const reubenHold = await group({ name: 'Leave off', min: 0, max: 3, options: [o('No sauerkraut'), o('No Russian dressing'), o('No Swiss')] });
  const side = await group({ name: 'Add a side', min: 0, max: 1, options: [o('Coleslaw, cup', 325), o('Potato salad, cup', 350), o('One potato latke', 325), o('Cup of matzo ball soup', 495)] });
  const bbq = await group({ name: 'Sauce', min: 1, max: 1, options: [o('Barbecue', 0, true), o('Hot barbecue'), o('Sauce on the side')] });
  const slice = await group({ name: 'Slice', description: 'Cut on the slicer when your order comes in.', min: 1, max: 1, options: [o('Thin, for sandwiches', 0, true), o('Shaved'), o('Thick')] });
  const latkeWith = await group({ name: 'With', min: 0, max: 2, options: [o('Applesauce'), o('Sour cream')] });
  const eggCream = await group({ name: 'Flavor', min: 1, max: 1, options: [o('Chocolate', 0, true), o('Vanilla'), o('Coffee')] });
  const soda = await group({ name: 'Flavor', min: 1, max: 1, options: [o('Black cherry', 0, true), o('Cream soda'), o('Celery soda'), o('Ginger ale')] });
  const milk = await group({ name: 'Milk', min: 1, max: 1, options: [o('Black', 0, true), o('Whole milk'), o('Oat milk', 75)] });
  const trayMix = await group({ name: 'The mix', min: 1, max: 1, options: [o('The classics: corned beef, pastrami, turkey', 0, true), o('Half meat, half vegetarian'), o('All vegetarian')] });
  const trayBread = await group({ name: 'Bread', min: 1, max: 1, options: [o('Seeded rye', 0, true), o('Half rye, half challah'), o('Mixed breads')] });
  const traySides = await group({ name: 'Add sides', description: 'Each serves the whole tray.', min: 0, max: 3, options: [o('Potato salad', 1800), o('Coleslaw', 1600), o('Pickle tray', 1200), o('A dozen black and white cookies', 3600)] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const slicer = await cat({ name: 'From the slicer', description: 'Brisket brined ten days, steamed for hours, sliced the minute your order comes in. Overstuffed means half again as much meat.' });
  const soups = await cat({ name: 'Soups & sides', description: 'Soup made every morning; latkes fried to order.' });
  const pound = await cat({ name: 'By the pound', description: 'From the deli case, sliced to order for your own sandwiches at home.' });
  const office = await cat({ name: 'For the office', description: 'Trays for a meeting, cut and labelled. Order a day or more ahead, and choose the time it arrives.' });
  const sweets = await cat({ name: 'Sweets & drinks', description: 'Baked here in the morning. Egg creams stirred to order.' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...withOptions(i) } })).id; return ids[i.name]; };
  const RYE = ['gluten'];
  await item({ categoryId: slicer, name: 'Corned beef on rye', description: 'Hand-sliced corned beef, piled on seeded rye with spicy brown mustard. A half-sour pickle on the side.', variants: [v('Regular', 1450), v('Overstuffed', 1895)], groupIds: [bread, mustard, cheese, pileOn, side], ...A([...RYE, 'mustard'], ['sesame', 'milk']), maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'Pastrami on rye', description: 'Smoked brisket with a black-pepper and coriander crust, sliced thick on seeded rye with spicy brown mustard.', variants: [v('Regular', 1550), v('Overstuffed', 1995)], groupIds: [bread, mustard, cheese, pileOn, side], ...A([...RYE, 'mustard'], ['sesame', 'milk']), maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'The Reuben', description: 'Corned beef, Swiss, sauerkraut and Russian dressing on rye, griddled in butter until the cheese runs.', variants: [v('Regular', 1625), v('Overstuffed', 2050)], groupIds: [bread, reubenHold, pileOn, side], ...A([...RYE, 'milk', 'eggs', 'mustard'], ['sesame']), maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'Polish Boy', description: 'The Cleveland one: a grilled kielbasa in a soft bun under fries, coleslaw and barbecue sauce. Eat it with a fork.', price: 1350, groupIds: [bbq, side], ...A(['gluten', 'eggs', 'mustard', 'soybeans']), maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'Smoked turkey & Swiss', description: 'Turkey breast smoked here, Swiss, lettuce, tomato and mayo on challah.', variants: [v('Regular', 1395), v('Overstuffed', 1795)], groupIds: [bread, mustard, pileOn, side], ...A(['gluten', 'eggs', 'milk'], ['sesame', 'mustard']), maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'Tuna melt', description: 'Tuna salad with celery and dill under melted cheddar, griddled on rye.', price: 1295, groupIds: [bread, side], ...A(['gluten', 'fish', 'eggs', 'milk', 'celery'], ['sesame']), maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'Egg salad on challah', description: 'Chopped egg, chives and black pepper with crisp lettuce on soft challah.', price: 1050, groupIds: [bread, side], ...A(['gluten', 'eggs'], ['sesame', 'mustard']), dietaryTags: ['vegetarian'], maxQuantity: 10 });
  await item({ categoryId: slicer, name: 'Smoked beet Reuben', description: 'Thin-sliced smoked beets, sauerkraut and a dairy-free Russian on griddled rye.', price: 1395, groupIds: [bread, side], ...A(['gluten', 'mustard'], ['sesame']), dietaryTags: ['vegan', 'dairy_free'], maxQuantity: 10 });

  await item({ categoryId: soups, name: 'Matzo ball soup', description: 'One big, light matzo ball in clear chicken broth with carrots, celery and dill.', variants: [v('Cup', 595), v('Bowl', 895), v('Quart', 1695)], ...A(['gluten', 'eggs', 'celery']), maxQuantity: 8 });
  await item({ categoryId: soups, name: 'Potato latkes', description: 'Three of them, crisp at the edges and fried to order.', price: 895, groupIds: [latkeWith], ...A(['eggs', 'gluten'], ['milk']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: soups, name: 'Potato knish', description: 'Peppery mashed potato and onion baked in a thin, crackly crust.', price: 575, ...A(['gluten', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: soups, name: 'Pickle dish', description: 'Half-sours and full-sours from our own barrels.', price: 350, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: soups, name: 'Coleslaw', description: 'Cabbage and carrot in a sweet-sour vinegar dressing. No mayo.', variants: [v('Cup', 395), v('Pint', 795)], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: soups, name: 'Potato salad', description: 'Red potatoes, mustard, dill and a little celery.', variants: [v('Cup', 425), v('Pint', 850)], ...A(['eggs', 'mustard', 'celery']), dietaryTags: ['vegetarian', 'gluten_free'] });

  await item({ categoryId: pound, name: 'Corned beef', variants: [v('½ lb', 1295), v('1 lb', 2450)], groupIds: [slice], ...A([]), dietaryTags: ['gluten_free', 'dairy_free'], maxQuantity: 6 });
  await item({ categoryId: pound, name: 'Pastrami', variants: [v('½ lb', 1395), v('1 lb', 2650)], groupIds: [slice], ...A([], ['mustard']), dietaryTags: ['gluten_free', 'dairy_free'], maxQuantity: 6 });
  await item({ categoryId: pound, name: 'Smoked turkey breast', variants: [v('½ lb', 1095), v('1 lb', 2050)], groupIds: [slice], ...A([]), dietaryTags: ['gluten_free', 'dairy_free'], maxQuantity: 6 });
  await item({ categoryId: pound, name: 'Beef salami', variants: [v('½ lb', 895), v('1 lb', 1650)], groupIds: [slice], ...A(['mustard']), dietaryTags: ['gluten_free', 'dairy_free'], maxQuantity: 6 });
  await item({ categoryId: pound, name: 'Swiss cheese', variants: [v('½ lb', 595), v('1 lb', 1095)], groupIds: [slice], ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 6 });
  await item({ categoryId: pound, name: 'Seeded rye loaf', description: 'Baked here every morning, sliced if you like.', price: 795, ...A(['gluten'], ['sesame']), dietaryTags: ['vegan'], maxQuantity: 6 });

  await item({ categoryId: office, name: 'Sandwich tray', description: 'Sandwiches cut in halves and labelled, pickles in the middle. Choose the mix and the bread.', variants: [v('Serves 6 to 8', 8500), v('Serves 10 to 12', 13500)], groupIds: [trayMix, trayBread, traySides], ...A(['gluten', 'eggs', 'milk', 'mustard'], ['sesame', 'fish']), maxQuantity: 4 });
  await item({ categoryId: office, name: 'Deli box for two', description: 'A corned beef and a pastrami, both regular on rye, a pint of coleslaw, pickles and two black and white cookies.', price: 4200, ...A(['gluten', 'eggs', 'milk', 'mustard'], ['sesame']), maxQuantity: 6 });

  await item({ categoryId: sweets, name: 'Black and white cookie', description: 'A soft, cakey cookie, half vanilla and half chocolate icing.', price: 450, ...A(['gluten', 'eggs', 'milk', 'soybeans']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: sweets, name: 'Rugelach', description: 'Four rolled cream-cheese pastries with apricot, cinnamon and walnut.', price: 650, ...A(['gluten', 'milk', 'nuts']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: sweets, name: 'Egg cream', description: 'Syrup, cold milk and a hard shot of seltzer, stirred until the head stands up. No egg, no cream.', price: 595, groupIds: [eggCream], ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sweets, name: 'Deli soda', price: 325, groupIds: [soda], ...A([], ['celery']), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sweets, name: 'Drip coffee', variants: [v('12 oz', 325), v('16 oz', 395)], groupIds: [milk], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });

  // Today: the overstuffed pastrami and the knishes are gone (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const pastramiBig = all().find((i) => i.id === ids['Pastrami on rye']).variants.find((x) => x.name === 'Overstuffed');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: pastramiBig.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Potato knish'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const pk = all().find((i) => i.id === ids['Pickle dish']);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: pk.id, quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+12165550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name === 'Downtown' ? '44115' : '44102' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Potato knish'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
