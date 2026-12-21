// "The counter": the steps from a brisket in brine to a sandwich on rye, in the order they happen.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import type { ImageValue } from '@profitstudio/restaurant-engine';
import { useContent } from '../lib/content';
import { picture } from '../lib/images';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { MenuLink } from './ui';

function Photo({ img, sizes, className, eager = false }: { img: ImageValue | null; sizes: string; className: string; eager?: boolean }) {
  const pic = picture(img);
  if (!img || !pic) return null;
  return (
    <figure className={className}>
      <picture>
        {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
        <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt={img.alt} width={img.w} height={img.h} loading={eager ? undefined : 'lazy'} decoding="async" />
      </picture>
    </figure>
  );
}

export function Story() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const steps = c.list('story.steps');
  const prep = ordering?.methods.pickup.enabled ? ordering.methods.pickup.prepMinutes : null;
  return (
    <div className="story">
      <section className="story-head" aria-labelledby="story-h">
        <div className="wrap">
          <p className="eyebrow">The counter</p>
          <h1 id="story-h" className="display"><WithNumerals text={c.text('story.title')} /></h1>
          {c.text('story.intro') && <p className="lede"><WithNumerals text={c.text('story.intro')} /></p>}
        </div>
      </section>

      <Photo img={c.image('story.slicer')} sizes="100vw" className="story-slicer" eager />

      <section className="wrap" aria-label="How a sandwich is made">
        <ol className="story-steps">
          {steps.map((s, i) => (
            <li key={i} className="story-step">
              <h2><span className="story-n num" aria-hidden="true">{i + 1}</span>{String(s.title ?? '')}</h2>
              {s.text ? <p><WithNumerals text={String(s.text)} /></p> : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap story-close" aria-labelledby="close-h">
        <Photo img={c.image('story.bread')} sizes="(min-width: 900px) 40vw, 100vw" className="story-close-photo" />
        <div className="story-close-text">
          <h2 id="close-h" className="h2">Take a number.</h2>
          {prep !== null && <p className="lede"><WithNumerals text={`Order now and it waits on the pickup shelf in about ${prep} minutes.`} /></p>}
          <MenuLink className="btn btn-primary btn-lg">Start your order</MenuLink>
        </div>
      </section>
    </div>
  );
}
