import React, { useEffect } from 'react';
import { useStudio } from '../context/StudioContext';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  ogImagePath?: string;
  ogImageAlt?: string;
  breadcrumbs?: BreadcrumbItem[];
  extraSchemas?: Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  canonicalPath,
  noindex = false,
  ogImagePath = '/og-studio.jpg',
  ogImageAlt = 'SRKDOST Barber Studio interior with leather chairs and warm brass lighting',
  breadcrumbs,
  extraSchemas,
}) => {
  const { content, services, reviews } = useStudio();

  useEffect(() => {
    const origin = window.location.origin;
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${origin}${cleanPath}`;
    const resolvedOgImage = ogImagePath.startsWith('http')
      ? ogImagePath
      : `${origin}${ogImagePath.startsWith('/') ? ogImagePath : `/${ogImagePath}`}`;
    const brandFullName = `${content.brandName || 'SRKDOST'} Barber Studio`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsertCanonical(canonicalUrl);

    // Open Graph
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', brandFullName);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', resolvedOgImage);
    upsertMeta('property', 'og:image:alt', ogImageAlt);

    // Twitter / X
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedOgImage);

    // Clear prior dynamic JSON-LD blocks before re-inserting
    document.head
      .querySelectorAll('script[data-seo-jsonld="true"]')
      .forEach((node) => node.remove());

    if (noindex) {
      return;
    }

    const activeServices = services.filter((s) => s.active);

    const localBusinessSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BarberShop',
      '@id': `${origin}/#barbershop`,
      name: brandFullName,
      url: origin,
      image: `${origin}/og-studio.jpg`,
      description: content.tagline
        ? `${content.tagline}. ${content.heroIntro}`
        : description,
      ...(content.address
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: content.address,
            },
          }
        : {}),
      ...(content.email ? { email: content.email } : {}),
      ...(content.openingHoursDisplay ? { openingHours: content.openingHoursDisplay } : {}),
      ...(activeServices.length > 0
        ? {
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: `${brandFullName} Services`,
              itemListElement: activeServices.map((service) => ({
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: service.name,
                  description: service.description,
                  serviceType: service.category,
                },
                ...(service.priceInr != null
                  ? {
                      price: String(service.priceInr),
                      priceCurrency: 'INR',
                    }
                  : {}),
              })),
            },
          }
        : {}),
    };

    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
      localBusinessSchema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: (sum / reviews.length).toFixed(1),
        reviewCount: reviews.length,
        bestRating: '5',
        worstRating: '1',
      };
      localBusinessSchema.review = reviews.slice(0, 5).map((r) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: r.authorName },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: String(r.rating),
          bestRating: '5',
          worstRating: '1',
        },
        reviewBody: r.comment,
      }));
    }

    const websiteSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: brandFullName,
      url: origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/haircuts?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };

    const webPageSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#barbershop` },
    };

    const schemas: Record<string, unknown>[] = [
      websiteSchema,
      localBusinessSchema,
      webPageSchema,
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: `${origin}${crumb.path.startsWith('/') ? crumb.path : `/${crumb.path}`}`,
        })),
      });
    }

    if (extraSchemas && extraSchemas.length > 0) {
      for (const extra of extraSchemas) {
        schemas.push(extra);
      }
    }

    for (const schema of schemas) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [
    title,
    description,
    canonicalPath,
    noindex,
    ogImagePath,
    ogImageAlt,
    breadcrumbs,
    extraSchemas,
    content.brandName,
    content.tagline,
    content.heroIntro,
    content.address,
    content.email,
    content.openingHoursDisplay,
    services,
    reviews,
  ]);

  return null;
};
