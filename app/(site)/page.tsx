import type { Metadata } from 'next';
import Link from 'next/link';
import InquiryForm from '@/components/InquiryForm';
import Photo from '@/components/Photo';
import PhotoCarousel from '@/components/PhotoCarousel';
import ServiceLink from '@/components/ServiceLink';
import WeekMenu from '@/components/WeekMenu';
import { getInstagramPosts } from '@/lib/instagram';
import { LINK_PREVIEW, galleryPhotos, photoSrc } from '@/lib/photos';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SAMPLE_WEEKS, SERVICES } from '@/lib/site-content';

// Re-rendered hourly so the Instagram feed stays current.
export const revalidate = 3600;

const TITLE = 'Miami Private Chef, Retreat Chef & Catering | Tailored Taste';
const DESCRIPTION =
  'Gaby Mendez is a Cuban-American private chef in Miami. Weekly cooking at home, specialized meal prep, retreats, and dinner parties across South Florida.';
const URL = 'https://www.mytailoredtaste.com/';

const openingPhoto = photoSrc('opening');
const OPENING_ALT =
  'Three plates of meatballs on soft polenta in an orange sauce, spooned with pesto and each topped with a basil leaf';

// The link preview is cropped to the front plate.
const LINK_PREVIEW_ALT =
  'A plate of meatballs on soft polenta in an orange sauce, spooned with pesto and topped with a basil leaf';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    // A 1200 by 630 crop of the opening photograph: link previews are
    // landscape and would cut the 4:5 plate wherever they liked.
    ...(LINK_PREVIEW
      ? { images: [{ url: LINK_PREVIEW, width: 1200, height: 630, alt: LINK_PREVIEW_ALT }] }
      : openingPhoto
        ? { images: [{ url: openingPhoto, alt: OPENING_ALT }] }
        : {}),
  },
  twitter: {
    card: LINK_PREVIEW || openingPhoto ? 'summary_large_image' : 'summary',
    title: TITLE,
    description: DESCRIPTION,
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Caterer',
      '@id': `${URL}#business`,
      name: 'Tailored Taste',
      slogan: 'Flavors True to You',
      description: DESCRIPTION,
      url: URL,
      founder: { '@type': 'Person', name: 'Gabriela Mendez', alternateName: 'Gaby Mendez', jobTitle: 'Private chef' },
      address: { '@type': 'PostalAddress', addressLocality: 'Miami', addressRegion: 'FL', addressCountry: 'US' },
      geo: { '@type': 'GeoCoordinates', latitude: 25.7617, longitude: -80.1918 },
      areaServed: [
        { '@type': 'City', name: 'Miami' },
        { '@type': 'AdministrativeArea', name: 'South Florida' },
      ],
      sameAs: [INSTAGRAM_URL],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Tailored Taste services',
        itemListElement: SERVICES.map(service => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: service.label, description: service.body },
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${URL}#website`,
      name: 'Tailored Taste',
      url: URL,
      publisher: { '@id': `${URL}#business` },
    },
  ],
};

// The form can only deliver if the inquiry has somewhere to go: the database,
// or Gaby's inbox. Without either this is a preview and sending is disabled.
function inquiryConnected(): boolean {
  const database = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  const inbox = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO);
  return database || inbox;
}

export default async function HomePage() {
  const posts = await getInstagramPosts();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Opening: a cookbook spread. The invitation comes first in the
          source (and on phones); on wide screens the photograph takes the
          left-hand page. */}
      <section className="spread" aria-labelledby="opening-heading">
        <div className="spread-text">
          <h1 id="opening-heading">Let me make you dinner.</h1>
          <p className="spread-intro">
            I’m Gaby Mendez, a Cuban-American private chef in Miami. I plan menus around what you love to eat, shop
            for groceries, and cook in your home. I also cater dinner parties and cook for multi-day retreats.
          </p>
          <div className="spread-actions">
            <a href="#inquire" className="btn btn-primary">
              Plan a menu with me
            </a>
            {SAMPLE_WEEKS.length > 0 && (
              <a href="#menus" className="link">
                See sample menus
              </a>
            )}
          </div>
        </div>
        <div className="spread-plate">
          <Photo
            slot="opening"
            alt={OPENING_ALT}
            sizes="(min-width: 60rem) 52vw, 100vw"
            priority
          />
        </div>
      </section>

      <section className="note" id="meet-gaby" aria-labelledby="note-heading">
        <div className="note-inner">
          <Photo
            slot="gaby"
            alt="Gaby Mendez in a black chef coat and a white bandana headscarf, smiling over her shoulder"
            // A 20rem column from 48rem; a 12rem plate above the letter below that.
            sizes="(min-width: 48rem) 20rem, 12rem"
            className="note-portrait"
          />
          <div className="note-letter">
            <h2 id="note-heading">A note from Gaby</h2>
            <p>
              Tell me about the dish you miss from home, or the lunch you’d happily eat three days in a row. Those
              are the things I like to know before I write a menu. On a typical weeknight, I serve a hot dinner and
              pack breakfast and lunch for the next day.
            </p>
            <p>
              I’ve cooked for a professional athlete and for high-net-worth households who value discretion,
              created fully vegan menus, and prepared meals for families who keep kosher. I also work with
              clients’ nutritionists to turn their plans into meals they look forward to eating.
            </p>
            <p className="signoff">Gaby</p>
            <p className="section-ask">
              <a href="#inquire" className="link">
                Plan a menu with me
              </a>
            </p>
          </div>
        </div>
      </section>

      {SAMPLE_WEEKS.length > 0 && (
        <section className="menus" id="menus" aria-labelledby="menus-heading">
          {/* Source order is the phone order: heading, the sheet, then the
              ask, so the section ends on the invitation. The plate shows only
              from 48rem, where the grid sets it beside the sheet. */}
          <div className="menus-inner">
            <header className="menus-head">
              <h2 id="menus-heading">A week from my kitchen</h2>
              <p className="menus-sample">Real menus from a household of two I cook for each week.</p>
            </header>
            <div className="menus-plate">
              <Photo
                slot="dish"
                alt="A fillet of white fish under a pistachio crust on a bright green purée, with a small terracotta dish of roasted sides"
                sizes="(min-width: 93rem) 26rem, (min-width: 54rem) 28vw, 15rem"
              />
            </div>
            <div className="menus-card">
              <WeekMenu weeks={SAMPLE_WEEKS} />
            </div>
            <p className="menus-ask">
              <a href="#inquire" className="btn btn-outline">
                Plan a menu with me
              </a>
            </p>
          </div>
        </section>
      )}

      <PhotoCarousel photos={galleryPhotos()} label="Photographs from my kitchen" />

      <section className="services" id="services" aria-labelledby="services-heading">
        <div className="services-inner">
          <header className="services-head">
            <h2 id="services-heading">How I can cook for you</h2>
            <p>
              Weekly cooking in Miami. For events and retreats elsewhere in South Florida, send me your dates and
              location.
            </p>
          </header>
          <dl className="services-list">
            {SERVICES.map(service => (
              <div className="service" key={service.slug}>
                <dt>
                  <ServiceLink slug={service.slug} label={service.label} />
                </dt>
                <dd>{service.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Shown only while there are posts; the footer always carries the profile link. */}
      {posts.length > 0 && (
      <section className="lately" aria-labelledby="lately-heading">
        <div className="lately-inner">
          <header className="lately-head">
            <h2 id="lately-heading">Lately, in my kitchen</h2>
            <a href={INSTAGRAM_URL} className="link" target="_blank" rel="noopener noreferrer">
              Follow @{INSTAGRAM_HANDLE}
              <span className="visually-hidden"> on Instagram (opens in a new tab)</span>
            </a>
          </header>
          <ul className="lately-grid">
              {posts.map(post => (
                <li key={post.id}>
                  <a href={post.permalink} target="_blank" rel="noopener noreferrer">
                    {/* Served by app/ig/[id]/route.ts from our own origin. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/ig/${post.id}`} alt={post.alt} loading="lazy" decoding="async" width={640} height={640} />
                    <span className="visually-hidden"> (opens on Instagram in a new tab)</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </section>
      )}

      <section className="inquire" id="inquire" aria-labelledby="inquire-heading">
        <div className="inquire-inner">
          <header className="inquire-head">
            <h2 id="inquire-heading">What do you have in mind?</h2>
            <p className="inquire-intro">
              A neighborhood, a date, and a little about who’s coming to the table are plenty to get us started.
              I’ll get back to you within <span className="nowrap">24–48 hours</span>.
            </p>
            <p className="inquire-terms">
              <Link href="/terms" className="link">
                How booking and payment work
              </Link>
            </p>
          </header>
          <InquiryForm connected={inquiryConnected()} />
        </div>
      </section>
    </>
  );
}
