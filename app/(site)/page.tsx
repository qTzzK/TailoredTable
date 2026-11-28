import type { Metadata } from 'next';
import Link from 'next/link';
import InquiryForm from '@/components/InquiryForm';
import Photo from '@/components/Photo';
import ServiceLink from '@/components/ServiceLink';
import { getInstagramPosts } from '@/lib/instagram';
import { photoSrc } from '@/lib/photos';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SAMPLE_MENUS, SERVICES } from '@/lib/site-content';

// Re-rendered hourly so the Instagram feed stays current.
export const revalidate = 3600;

const TITLE = 'Miami Private Chef, Retreat Chef & Catering | Tailored Taste';
const DESCRIPTION =
  'Gaby Mendez is a Cuban-American private chef in Miami. Weekly cooking at home, specialized meal prep, retreats, and dinner parties across South Florida.';
const URL = 'https://www.mytailoredtaste.com/';

const cakePhoto = photoSrc('cake');

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    ...(cakePhoto ? { images: [{ url: cakePhoto, alt: 'Cake with pomegranate and thyme' }] } : {}),
  },
  twitter: {
    card: cakePhoto ? 'summary_large_image' : 'summary',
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
            <a href="#menus" className="link">
              See sample menus
            </a>
          </div>
        </div>
        <figure className="spread-plate">
          <Photo
            slot="cake"
            alt="A white frosted cake dotted with pomegranate seeds and sprigs of thyme, on a glass stand on a weathered wooden table outdoors"
            sizes="(min-width: 60rem) 52vw, 100vw"
            priority
          />
          <figcaption>Cake with pomegranate and thyme</figcaption>
        </figure>
      </section>

      <section className="note" id="meet-gaby" aria-labelledby="note-heading">
        <div className="note-inner">
          <Photo
            slot="gaby"
            alt="Gaby Mendez in a black chef coat and a white bandana headscarf, smiling over her shoulder"
            sizes="(min-width: 60rem) 22rem, (min-width: 40rem) 40vw, 70vw"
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

      <section className="menus" id="menus" aria-labelledby="menus-heading">
        <div className="menus-inner">
          <div>
            <header className="menus-head">
              <h2 id="menus-heading">A few menus from my kitchen</h2>
              <p className="menus-sample">Three sample menus, to give you an idea.</p>
            </header>
            <div className="menus-card">
              {SAMPLE_MENUS.map(menu => (
                <section className="menu" key={menu.occasion}>
                  <h3>{menu.occasion}</h3>
                  <ul>
                    {menu.dishes.map(dish => (
                      <li key={dish}>{dish}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <p className="section-ask">
              <a href="#inquire" className="link">
                Plan a menu with me
              </a>
            </p>
          </div>
          <div className="menus-plate">
            <Photo
              slot="dish"
              alt="Saucy rice with chicken, peas and red pepper on a white plate, with two halves of lime"
              sizes="(min-width: 60rem) 38vw, 100vw"
            />
            {/* Joins from 60rem, where the menu sheet is tall enough for two. */}
            <Photo
              slot="dish-2"
              alt="A whole roasted fish under slices of lime on a white platter, with dishes of roasted zucchini and browned potatoes"
              sizes="(min-width: 60rem) 38vw, 1px"
            />
          </div>
        </div>
      </section>

      {/* Four plates edge to edge; two by two on a phone. */}
      <div className="plates">
        <Photo
          slot="row-1"
          alt="Three plates of meatballs on soft polenta in an orange sauce, spooned with pesto and each topped with a basil leaf"
          sizes="(min-width: 48rem) 25vw, 50vw"
        />
        <Photo
          slot="row-2"
          alt="Grey bowls of tagliatelle in a meat sauce, each topped with a basil leaf, around a small dish of grated cheese"
          sizes="(min-width: 48rem) 25vw, 50vw"
        />
        <Photo
          slot="row-3"
          alt="A whole fish roasted under a green herb crust on baking paper, with roasted cherry tomatoes on the vine"
          sizes="(min-width: 48rem) 25vw, 50vw"
        />
        <Photo
          slot="row-4"
          alt="A terracotta dish of dessert covered in cream and streaked with passion fruit"
          sizes="(min-width: 48rem) 25vw, 50vw"
        />
      </div>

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
