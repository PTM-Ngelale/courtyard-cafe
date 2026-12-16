import { Fragment } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/Button";
import { MagneticButton } from "@/components/MagneticButton";
import { Tag } from "@/components/Tag";
import { Photo } from "@/components/Photo";
import { Logo } from "@/components/Logo";
import { Venue3D } from "@/components/Venue3D";
import { getMenuLayout } from "@/data/menu-layout";
import { GALLERY_PREVIEW } from "@/data/gallery";
import { contact, hours, hoursSummary } from "@/data/site";


// Favourite prices come from NanoTek Commerce; refresh every 5 minutes.
export const revalidate = 300;

export default async function HomePage() {
  const { favourites } = await getMenuLayout();
  return (
    <>
      <Header />

      <main id="top">
        {/* ===================== Hero ===================== */}
        <section className="hero">
          <div className="hero__glow" aria-hidden="true" />

          <div className="hero__text" data-reveal-stagger>
            <Logo
              className="hero__mark"
              alt=""
              sizes="(max-width: 700px) 92px, 124px"
              priority
            />
            <p className="hero__eyebrow">Café &amp; Kitchen · Port Harcourt</p>
            <h1>Where every moment blooms</h1>
            <p className="hero__lede">
              Long breakfasts, easy lunches, and something tall and cold for the
              afternoon. We&apos;re here from morning till late.
            </p>
            <div className="hero__actions">
              <MagneticButton href="/book/">Order now</MagneticButton>
              <Button href="/menu/" variant="ghost">
                See the menu
              </Button>
            </div>
            <div className="hero__meta">
              <span>{hoursSummary.hero}</span>
            </div>
          </div>

          <div className="hero__photos" data-reveal>
            <figure className="hero__photo">
              <Photo
                name="breakfast"
                alt="English breakfast"
                sizes="(max-width: 700px) 45vw, 28vw"
                priority
              />
            </figure>
            <figure className="hero__photo hero__photo--offset">
              <Photo
                name="milkshake"
                alt="Strawberry milkshake"
                sizes="(max-width: 700px) 45vw, 28vw"
                priority
              />
            </figure>
          </div>
        </section>

        {/* ===================== About ===================== */}
        <section
          id="about"
          className="section section--bordered about"
          data-reveal
        >
          <div className="about__text">
            <p className="kicker">The cafe</p>
            <h2 className="about__title">
              A green corner of Port Harcourt, built for long meals
            </h2>
            <p className="prose">
              We started as a small kitchen with a few tables and far too many
              ferns. It still feels that way. The food takes its time, the
              coffee is made right, and it&apos;s quiet enough to hear the
              person across from you.
            </p>
            <p className="prose">
              Breakfast is on all day. Lunch is mostly the food we grew up on,
              like smoky jollof, asun fried rice and yamarita, plus the burgers
              and pasta people keep coming back for.
            </p>
            <div className="about__tags">
              <Tag variant="accent">All-day breakfast</Tag>
              <Tag variant="outline">Fresh pastries</Tag>
              <Tag variant="outline">Cocktails &amp; mocktails</Tag>
              <Tag variant="outline">Free wifi</Tag>
            </div>
          </div>
          <figure className="about__photo">
            <Photo
              name="wings"
              alt="Honey glazed wings with sweet potato fries"
              sizes="(max-width: 700px) 90vw, 44vw"
            />
          </figure>
        </section>

        {/* ===================== Menu preview ===================== */}
        <section id="menu" className="section section--bordered favourites">
          <div className="section-head" data-reveal>
            <div>
              <p className="kicker">Kitchen &amp; bar</p>
              <h2>Courtyard favourites</h2>
            </div>
            <p className="section-subline">{hoursSummary.kitchen}</p>
          </div>
          <ul className="favourites-grid" data-reveal-stagger>
            {favourites.map((f) => (
              <li className="favourite" key={f.name}>
                <figure className="favourite__photo">
                  <Photo
                    name={f.photo}
                    alt={f.alt}
                    sizes="(max-width: 560px) 90vw, (max-width: 900px) 45vw, 22vw"
                  />
                </figure>
                <div className="favourite__text">
                  <h3>{f.name}</h3>
                  <p>{f.blurb}</p>
                  <span className="favourite__price">
                    {f.from && 'From '}₦{f.price}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="favourites-actions" data-reveal>
            <Button href="/menu/" variant="primary">
              See the full menu
            </Button>
            <Button href="/book/" variant="ghost">
              Order now
            </Button>
          </div>
        </section>

        {/* ===================== Gallery ===================== */}
        <section id="gallery" className="section section--bordered">
          <div className="section-head" data-reveal>
            <div>
              <p className="kicker">On the pass</p>
              <h2>From the courtyard</h2>
            </div>
            <a
              className="gallery__link"
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer me"
            >
              {contact.instagramHandle}{" "}
              <span className="gallery__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
          <div className="gallery-grid" data-reveal-stagger>
            {GALLERY_PREVIEW.map((photo) => (
              <figure className="gallery__figure" key={photo.name}>
                <Photo
                  name={photo.name}
                  alt={photo.alt}
                  sizes="(max-width: 560px) 90vw, (max-width: 900px) 45vw, 30vw"
                />
              </figure>
            ))}
          </div>
          <div className="favourites-actions" data-reveal>
            <Button href="/gallery/" variant="primary">
              See the gallery
            </Button>
          </div>
        </section>

        {/* ===================== The space (3D) ===================== */}
        <section id="space" className="section section--bordered space" aria-labelledby="space-title">
          <div className="section-head" data-reveal>
            <div>
              <p className="kicker">The space</p>
              <h2 id="space-title">Find your spot</h2>
            </div>
            <p className="section-subline">
              The cafe, the umbrellas on the patio, the lawn or the bush bar.
            </p>
          </div>
          <Venue3D />
        </section>

        {/* ===================== Visit (dark band) ===================== */}
        <section id="visit" className="section visit on-dark" data-reveal>
          <div className="visit__intro">
            <p className="kicker visit__kicker">Visit</p>
            <h2 className="visit__title">Come sit under the ferns</h2>
            <p className="visit__prose">
              Walk in any time. If you&apos;re a group of six or more, or you
              want the whole courtyard for an evening, give us a call first.
            </p>
            <div className="visit__actions">
              <Button href={contact.phoneHref} variant="primary">
                {contact.phoneDisplay}
              </Button>
              {contact.email ? (
                <Button href={`mailto:${contact.email}`} variant="ghost">
                  {contact.email}
                </Button>
              ) : null}
              <Button
                href={contact.instagramUrl}
                variant="ghost"
                target="_blank"
                rel="noopener noreferrer me"
              >
                <svg
                  viewBox="0 0 256 256"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={16}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="36" y="36" width="184" height="184" rx="48" />
                  <circle cx="128" cy="128" r="40" />
                  <circle
                    cx="180"
                    cy="75.9"
                    r="10"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
                {contact.instagramHandle}
              </Button>
            </div>
          </div>

          <div className="visit__details">
            <div>
              <h3 className="visit__label">Hours</h3>
              {hours.map((row) => (
                <div className="visit__hours-row" key={row.d}>
                  <span className="visit__day">{row.d}</span>
                  <span className="visit__time">{row.h}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="visit__label">Address</h3>
              <p className="visit__address">
                {contact.addressLines.map((line, i) => (
                  <Fragment key={line}>
                    {i > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
