import { Fragment } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/Button";
import { MagneticButton } from "@/components/MagneticButton";
import { Photo } from "@/components/Photo";
import { Venue3D } from "@/components/Venue3D";
import { getMenuLayout } from "@/data/menu-layout";
import { contact, hours, hoursSummary } from "@/data/site";


// Favourite prices come from NanoTek Commerce; refresh every 5 minutes.
export const revalidate = 300;

export default async function HomePage() {
  const { favourites } = await getMenuLayout();
  // Wings lead: the breakfast photo is already the hero.
  const dishes = [...favourites].sort(
    (a, b) => Number(b.photo === "wings") - Number(a.photo === "wings"),
  );
  return (
    <>
      <Header />

      <main id="top">
        {/* ===================== Hero ===================== */}
        <section className="hero on-dark">
          <div className="hero__text" data-reveal-stagger>
            <h1>All-day breakfast, under the ferns</h1>
            <p className="hero__lede">
              Jollof, burgers, pasta and thick milkshakes too. Walk in at Reef
              Court Estate, Port Harcourt. Live in the estate? We deliver.
            </p>
            <div className="hero__actions">
              <MagneticButton href="/book/">Order delivery</MagneticButton>
              <Button href="/menu/" variant="ghost">
                See the menu
              </Button>
            </div>
            <p className="hero__meta">{hoursSummary.hero}</p>
          </div>

          <figure className="hero__photo" data-reveal>
            <Photo
              name="breakfast"
              alt="Full English breakfast with eggs, sausages, beans and toast"
              sizes="(max-width: 899px) 100vw, 50vw"
              priority
            />
          </figure>
        </section>

        {/* ===================== About ===================== */}
        <section
          id="about"
          className="section section--bordered about"
          data-reveal
        >
          <div className="about__text">
            <h2 className="about__title">
              A green corner of Port Harcourt, built for long meals
            </h2>
            <p className="prose">
              The food takes its time, the coffee is made right, and it&apos;s
              quiet enough to hear the person across from you. Come for smoky
              jollof, asun fried rice and yamarita, or stay a while on the free
              wifi.
            </p>
          </div>
          <figure className="about__photo">
            <Photo
              name="milkshake"
              alt="Strawberry milkshake on a table beside the ferns"
              sizes="(max-width: 700px) 90vw, 44vw"
            />
          </figure>
        </section>

        {/* ===================== Menu preview ===================== */}
        <section id="menu" className="section section--bordered favourites">
          <div className="section-head" data-reveal>
            <div>
              <h2>Courtyard favourites</h2>
            </div>
            <p className="section-subline">{hoursSummary.kitchen}</p>
          </div>
          <ul className="favourites-grid" data-reveal-stagger>
            {dishes.map((f, i) => (
              <li
                className={`favourite${i === 0 ? " favourite--lead" : ""}`}
                key={f.name}
              >
                <figure className="favourite__photo">
                  <Photo
                    name={f.photo}
                    alt={f.alt}
                    sizes={
                      i === 0
                        ? "(max-width: 899px) 90vw, 50vw"
                        : "(max-width: 899px) 112px, 168px"
                    }
                  />
                </figure>
                <div className="favourite__text">
                  <h3>{f.name}</h3>
                  <p>{f.blurb}</p>
                  <span className="favourite__price">
                    {f.from && "From "}₦{f.price}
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

        {/* ===================== The space (3D) ===================== */}
        <section id="space" className="section section--bordered space" aria-labelledby="space-title">
          <div className="section-head" data-reveal>
            <div>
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
