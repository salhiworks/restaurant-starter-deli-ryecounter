// The home page is the order page: the now-serving sign and a sandwich cut open, then the
// menu with the order beside it, then the slicer and the room. Every name, price, size, option,
// allergen, "sold out", pickup time and opening time comes from the engine.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem, OrderingStatus } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { phone, price, timeIn } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { CartPanel } from './Cart';
import { ItemSheet } from './ItemSheet';
import { WithNumerals } from './Num';
import { Sign } from './Sign';
import { StatusLine } from './StatusLine';
import { goTo, MenuLink, useUi } from './ui';
import { useTodayHours } from './WeekHours';

/** How wide the hero sandwich is drawn; index.html's preload repeats it. */
const HERO_SIZES = '(min-width: 1600px) 600px, (min-width: 960px) 40vw, 100vw';
const isFeature = (c: MenuCategory) => (site.featureCategories as readonly string[]).includes(c.name);

/** True from 1200 px: the order sits beside the menu instead of in a drawer. */
const WIDE = '(min-width: 1200px)';
const subscribeWide = (on: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', on); return () => q.removeEventListener('change', on); };
export const useWide = () => useSyncExternalStore(subscribeWide, () => matchMedia(WIDE).matches, () => false);

export function Home() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const wide = useWide();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const ready = !!(m && ordering);

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
  }, [ready]);

  return (
    <>
      <Hero />

      {c.on('notice.show') && c.text('notice.text') && (
        <aside className="notice" aria-label={c.text('notice.label') || 'News'}>
          <div className="wrap notice-row">
            {c.text('notice.label') && <span className="notice-tag">{c.text('notice.label')}</span>}
            <p><WithNumerals text={c.text('notice.text')} /></p>
          </div>
        </aside>
      )}

      <section id="menu" className="menu" aria-labelledby="menu-h">
        <div className="wrap menu-top">
          <h2 id="menu-h" className="h2" tabIndex={-1}>The menu</h2>
          <p className="menu-hint">Choose a sandwich for its bread, size and extras. Nothing is sliced until you order.</p>
        </div>
        {status === 'loading' && !m && <p role="status" className="wrap menu-state">Loading the menu…</p>}
        {!ready && status !== 'loading' && (
          <div role="alert" className="wrap menu-state">
            <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
            <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
          </div>
        )}
        {m && ordering && (
          <>
            <Tabs categories={m.categories} />
            <div className={`wrap menu-layout${wide ? ' has-col' : ''}`}>
              <div className="menu-main">
                {m.categories.map((cat) => <Category key={cat.id} cat={cat} menu={m} onChoose={setOpen} />)}
              </div>
              {wide && (
                <aside className="order-col" aria-labelledby="col-title">
                  <CartPanel variant="column" />
                </aside>
              )}
            </div>
          </>
        )}
      </section>

      <SlicerBand />
      <VisitStrip />
      {open && m && <ItemSheet item={open} menu={m} onClose={(name) => { setOpen(null); if (name) ui.notifyAdded(name); }} />}
    </>
  );
}

/** A time on the sign: "7:00 AM" today, "TUE 7AM" on another day (the restaurant's clock). */
function ledTime(iso: string, s: OrderingStatus) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: s.timeZone, weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: s.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  const period = get('dayPeriod').toUpperCase().replace(/\W/g, '');
  if (day === s.date) return `${get('hour')}:${get('minute')} ${period}`;
  return `${get('weekday').toUpperCase()} ${get('hour')}${get('minute') === '00' ? '' : `:${get('minute')}`}${period}`;
}

/** What the sign says about ordering right now: the engine's facts, phrased for the counter. */
function signFor(s: OrderingStatus, counter: string | null) {
  const tz = s.timeZone;
  const { pickup, delivery } = s.methods;
  const today = counter ? (counter === 'Closed today' ? 'The counter is closed today' : `Counter open ${counter} today`) : null;
  if (s.mode === 'off') return { tone: 'off', label: 'Online ordering is off', text: 'CALL US', spoken: 'Online ordering is off.', foot: ['Call us, or order at the counter.'] };
  if (s.mode === 'paused') {
    const foot = `${s.pauseMessage || 'We paused online orders for a moment.'}${s.pauseUntil ? ` Back around ${timeIn(s.pauseUntil, tz)}.` : ''}`;
    return { tone: 'wait', label: 'Orders paused', text: 'PAUSED', spoken: 'Online orders are paused.', foot: [foot] };
  }
  if (s.openNow) {
    const m = pickup.enabled ? pickup : delivery.enabled ? delivery : null;
    // While the week's hours load, an empty line holds their place, so nothing moves when they arrive.
    const foot = [today ?? '\u00a0', pickup.enabled && delivery.enabled ? `Delivery about ${delivery.prepMinutes}\u00a0min` : null].filter((x): x is string => !!x);
    if (!m) return { tone: 'open', label: 'Taking orders', text: 'OPEN', spoken: 'Taking orders now.', foot };
    const label = pickup.enabled ? 'Pickup in about' : 'Delivery in about';
    return { tone: 'open', label, text: `${m.prepMinutes} MIN`, spoken: `Taking orders. ${label} ${m.prepMinutes} minutes.`, foot };
  }
  const ahead = s.scheduling.daysAhead > 0 || s.scheduling.laterToday;
  if (!s.nextOpenAt) return { tone: 'wait', label: 'Closed right now', text: 'CLOSED', spoken: 'Closed right now.', foot: [ahead ? 'Order ahead for later.' : 'Check back soon.'] };
  return {
    tone: 'wait', label: 'Ordering opens', text: ledTime(s.nextOpenAt, s),
    spoken: `Closed right now. Ordering opens ${timeIn(s.nextOpenAt, tz, true)}.`, foot: [ahead ? 'Closed right now · order ahead now' : 'Closed right now'],
  };
}

function HeroSign({ s }: { s: OrderingStatus }) {
  const w = signFor(s, useTodayHours());
  return (
    <div className={`hero-sign tone-${w.tone}`} role="status">
      <Sign label={w.label} text={w.text} spoken={w.spoken} cells={8} dim={w.tone === 'off'}>
        {w.foot.length > 0 && <p className="sign-foot">{w.foot.map((l, i) => <span key={i}><WithNumerals text={l} /></span>)}</p>}
      </Sign>
    </div>
  );
}

function Hero() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const img = c.image('top.photo');
  const pic = picture(img);
  const showSign = c.on('top.sign');
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          {ordering && (showSign ? <HeroSign s={ordering} /> : <StatusLine status={ordering} />)}
          <h1 id="hero-h" className="display"><WithNumerals text={c.text('top.headline')} /></h1>
          {c.text('top.intro') && <p className="hero-intro">{c.text('top.intro')}</p>}
          <div className="hero-actions">
            <MenuLink className="btn btn-primary btn-lg btn-ticket">Start your order</MenuLink>
            <Link to="/the-counter" className="text-link">The counter</Link>
          </div>
        </div>
        {img && pic && (
          <figure className="hero-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={HERO_SIZES} />}
              <img src={pic.src} srcSet={pic.srcSet} sizes={HERO_SIZES} alt={img.alt} width={img.w} height={img.h} fetchPriority="high" />
            </picture>
          </figure>
        )}
      </div>
    </section>
  );
}

/** The sticky row of menu sections. It follows the reader down the page. */
function Tabs({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.tabs')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current section's name in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="tabs" aria-label="Menu sections">
      <div className="wrap tabs-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const days = [...new Set(c.windows.map((w) => w.weekday))];
  return `Served ${days.length === 7 ? 'daily' : days.map((d) => DAYS[d]).join(', ')}`;
}

function Category({ cat, menu: m, onChoose }: { cat: MenuCategory; menu: MenuData; onChoose(i: MenuItem): void }) {
  const withPhoto = cat.items.filter((i) => itemImage(i));
  const without = cat.items.filter((i) => !itemImage(i));
  return (
    <section id={`cat-${cat.id}`} className="cat" aria-labelledby={`h-${cat.id}`}>
      <header className="cat-head">
        <h3 id={`h-${cat.id}`} className="cat-name" tabIndex={-1}>{cat.name}</h3>
        {cat.description && <p className="cat-desc"><WithNumerals text={cat.description} /></p>}
        {servedWhen(cat) && <p className="cat-when">{servedWhen(cat)}</p>}
      </header>
      {/* Sandwiches with a photograph stand as cross-sections; anything without one is a ruled row
          (never an empty frame), so a new item reads well before its picture is taken. */}
      {withPhoto.length > 0 && (isFeature(cat)
        ? <ul className="cuts">{withPhoto.map((i) => <Cut key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>
        : <ul className="tiles">{withPhoto.map((i) => <Tile key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>)}
      {without.length > 0 && <ul className="item-rows">{without.map((i) => <Row key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>}
    </section>
  );
}

function Prices({ item, menu: m }: { item: MenuItem; menu: MenuData }) {
  if (item.price !== null) return <p className="prices"><span className="pr"><span className="pr-price">{price(item.price, m.currency)}</span></span></p>;
  return (
    <p className="prices">
      {item.variants.map((v) => (
        <span key={v.id} className={v.available ? 'pr' : 'pr is-gone'}>
          <span className="pr-size">{v.name}</span>
          <span className="pr-price">{price(v.price, m.currency)}</span>
          {!v.available && <span className="pr-note">sold out</span>}
        </span>
      ))}
    </p>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>;
}

function Pick({ item, onChoose, hint }: { item: MenuItem; onChoose(): void; hint: string }) {
  return (
    <button type="button" className="pick" disabled={!item.available} onClick={onChoose}>
      {item.name}<span className="sr-only">{item.available ? `, ${hint}` : ', sold out'}</span>
    </button>
  );
}

function Photo({ item, sizes, className }: { item: MenuItem; sizes: string; className: string }) {
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  return (
    <div className={className}>
      {pic && (
        <picture>
          {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
          <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt="" loading="lazy" decoding="async" width={960} height={960} />
        </picture>
      )}
    </div>
  );
}

function Add({ item }: { item: MenuItem }) {
  return item.available ? <span className="add" aria-hidden="true"><span className="add-plus" />Add</span> : <span className="sold">Sold out</span>;
}

/** A sandwich as a cross-section: the cut face first, then what is in it. */
function Cut({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={item.available ? 'cut' : 'cut is-out'}>
      <Photo item={item} className="cut-photo" sizes="(min-width: 1200px) 400px, (min-width: 720px) 45vw, 100vw" />
      <div className="cut-body">
        <h4 className="cut-name"><Pick item={item} onChoose={onChoose} hint="choose the bread and size and add to your order" /></h4>
        <Marks item={item} />
        {item.description && <p className="cut-desc">{item.description}</p>}
        <div className="cut-foot">
          <Prices item={item} menu={m} />
          <Add item={item} />
        </div>
      </div>
    </li>
  );
}

function Tile({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={item.available ? 'tile' : 'tile is-out'}>
      <Photo item={item} className="tile-photo" sizes="(min-width: 1200px) 240px, (min-width: 720px) 30vw, 46vw" />
      <h4 className="tile-name"><Pick item={item} onChoose={onChoose} hint="add to your order" /></h4>
      <Marks item={item} />
      <Prices item={item} menu={m} />
      <Add item={item} />
    </li>
  );
}

function Row({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={item.available ? 'item-row' : 'item-row is-out'}>
      <div>
        <h4 className="item-row-name"><Pick item={item} onChoose={onChoose} hint="add to your order" /></h4>
        <Marks item={item} />
        {item.description && <p className="item-row-desc">{item.description}</p>}
      </div>
      <div className="item-row-side">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function SlicerBand() {
  const c = useContent();
  const slicer = c.image('story.slicer');
  const pic = picture(slicer);
  return (
    <section className="band" aria-labelledby="band-h">
      <div className="wrap band-grid">
        {slicer && pic && (
          <figure className="band-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={slicer.alt} width={slicer.w} height={slicer.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
        <div className="band-text">
          <p className="eyebrow">The counter</p>
          <h2 id="band-h" className="h2"><WithNumerals text={c.text('story.title')} /></h2>
          {c.text('story.intro') && <p><WithNumerals text={c.text('story.intro')} /></p>}
          <Link to="/the-counter" className="text-link">From brine to rye</Link>
        </div>
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const room = c.image('visit.image');
  const pic = picture(room);
  const a = s?.business.address;
  return (
    <section className="wrap visit-strip" aria-labelledby="vs-h">
      <div className="visit-strip-grid">
        <div className="vs-text">
          <p className="eyebrow">Visit</p>
          <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
          {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
          {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
          <Link to="/visit" className="text-link">Hours, pickup and delivery areas</Link>
        </div>
        {room && pic && (
          <figure className="vs-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={room.alt} width={room.w} height={room.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
      </div>
    </section>
  );
}
