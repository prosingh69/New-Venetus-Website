import React from 'react';
import { NavLink, useLocation, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { MapPin } from 'lucide-react';
import LocationHero from '../Components/Hero/LocationHero';
import OurDesignService from '../Components/OurDesignService/OurDesignService';
import InteriorsByProperty from '../Components/InteriorsByProperty/InteriorsByProperty';
import SimpleProcess from '../Components/Process/SimpleProcess';
import CompanyIntro from '../Components/CompanyIntro/CompanyIntro';
import ResidentialProjects from '../Components/ResidentialProjects/ResidentialProjects';
import WhyChoose from '../Components/WhyChoose/WhyChoose';
import Testimonial from '../Components/Testimonial/Testimonial';
import TestimonialVideoSection from '../Components/Testimonial/TestimonialVideoSection';
import HomeFAQ from '../Components/HomeFAQ/HomeFAQ';
import LastCTA from '../Components/LastCTA/LastCTA';
import { locationsData } from '../data/locations';

const LocationHome = () => {
  const { slug } = useParams();
  const location = useLocation();

  // Extract location slug from url: /interior-designers-in-indiranagar or /interior-designers-sarjapura
  let currentSlug = slug || '';
  if (!currentSlug) {
    const path = location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
    currentSlug = path
      .replace(/^interior-designers-in-/, '')
      .replace(/^interior-designers-/, '');
  }

  // Lookup location configuration or generate fallback dynamically
  const locConfig = locationsData[currentSlug] || {
    name: currentSlug
      ? currentSlug
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
      : 'Bangalore',
    title: `Interior Designers in ${
      currentSlug
        ? currentSlug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        : 'Bangalore'
    }, Bangalore | Venetus Interior`,
    desc: `Transform your home with top interior designers in ${
      currentSlug
        ? currentSlug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        : 'Bangalore'
    }. Venetus Interior crafts luxury living spaces with up to 10-year warranty.`,
    image: '/design.jpg',
    highlightProject: `${
      currentSlug
        ? currentSlug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        : 'Bangalore'
    } Residential Projects`,
    secondHeroStatement: `Bespoke luxury homes and modular interiors crafted for apartments and villas in ${
      currentSlug
        ? currentSlug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        : 'Bangalore'
    }, Bangalore — backed by up to 10-year warranty and in-house execution.`,
    apartments: [`Top Apartments in ${currentSlug || 'Bangalore'}`, 'Luxury Communities', 'Gated Residences'],
    subTag: `${
      currentSlug
        ? currentSlug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        : 'Bangalore'
    } Living`
  };

  // One canonical URL per area, whichever address was typed: lowercase, always "/interior-designers-in-<area>",
  // and "sarjapura" is the same page as "sarjapur" (otherwise Google sees duplicate pages).
  const canonicalSlug = currentSlug.toLowerCase() === 'sarjapura' ? 'sarjapur' : currentSlug.toLowerCase();
  const canonicalUrl = `https://www.venetusinterior.in/interior-designers-in-${canonicalSlug}`;

  // Structured Data (JSON-LD) for Google Local SEO & Rich Snippets
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: `Venetus Interior - Interior Designers in ${locConfig.name}`,
    description: locConfig.desc,
    url: canonicalUrl,
    telephone: '+919916565945',
    priceRange: '₹₹₹',
    image: `https://www.venetusinterior.in${locConfig.image || '/design.jpg'}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: locConfig.name,
      addressRegion: 'Karnataka',
      addressCountry: 'IN'
    },
    areaServed: [
      {
        '@type': 'AdministrativeArea',
        name: `${locConfig.name}, Bangalore`
      },
      {
        '@type': 'City',
        name: 'Bangalore'
      }
    ]
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.venetusinterior.in/'
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: `Interior Designers in ${locConfig.name}`,
        item: canonicalUrl
      }
    ]
  };

  // Canonical service areas list for internal cross-linking (excludes the 'sarjapura' alias)
  const otherAreas = Object.entries(locationsData)
    .filter(([areaSlug]) => areaSlug !== 'sarjapura' && areaSlug !== canonicalSlug);

  return (
    <>
      <Helmet prioritizeSeoTags>
        <title>{locConfig.title}</title>
        <meta name="description" content={locConfig.desc} />
        <meta name="robots" content="index, follow" />
        <meta
          name="keywords"
          content={`interior designers in ${locConfig.name}, interior design ${locConfig.name}, home decor ${locConfig.name}, modular kitchen ${locConfig.name}, Venetus Interior`}
        />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={locConfig.title} />
        <meta property="og:description" content={locConfig.desc} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={`https://www.venetusinterior.in${locConfig.image || '/og-public.jpg'}`} />
        <meta property="twitter:title" content={locConfig.title} />
        <meta property="twitter:description" content={locConfig.desc} />
        <script type="application/ld+json">
          {JSON.stringify(localBusinessSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      <div className="w-full bg-black min-h-screen text-white overflow-hidden">
        {/* Two-Panel Location Hero: Panel 1 (Homepage Centered Design) + Panel 2 (Bottom TrustBelt & Hyper-local Projects) */}
        <LocationHero locConfig={locConfig} locationName={locConfig.name} bgImage={locConfig.image} />

        {/* Design Services tailored for location */}
        <OurDesignService locationName={locConfig.name} />

        {/* Interiors by Property (Apartments, Villas, Penthouses) */}
        <InteriorsByProperty locationName={locConfig.name} />

        {/* Process tailored for location */}
        <SimpleProcess locationName={locConfig.name} />

        {/* Company Intro & Consultation Form tailored for location */}
        <CompanyIntro locationName={locConfig.name} />

        {/* Residential Video Projects tailored for location */}
        <ResidentialProjects locationName={locConfig.name} />

        {/* Why Choose Us tailored for location */}
        <WhyChoose locationName={locConfig.name} />

        {/* Testimonials */}
        <Testimonial locationName={locConfig.name} />

        {/* YouTube Video Window Cinema Section */}
        <TestimonialVideoSection />

        {/* FAQ tailored for location */}
        <HomeFAQ locationName={locConfig.name} />

        {/* Hyper-Local Service Area Cross-Links for Crawlability & Discovery */}
        <section className="w-full bg-[#111114] py-12 sm:py-16 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 lg:px-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-[#E9C27A] mb-2">
                  Bangalore Service Network
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-medium text-white">
                  Interior Designers Across Nearby Bangalore Localities
                </h2>
              </div>
              <p className="font-body text-xs sm:text-sm text-white/60 max-w-md">
                Serving {locConfig.name} ({locConfig.apartments?.slice(0, 2).join(', ')}) and premier residential communities across Bangalore.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {otherAreas.map(([areaSlug, area]) => (
                <NavLink
                  key={areaSlug}
                  to={`/interior-designers-in-${areaSlug}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-primary/15 border border-white/10 hover:border-primary/40 text-xs sm:text-sm text-white/80 hover:text-[#E9C27A] transition-colors font-body"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#E9C27A] shrink-0" />
                  <span>Interior Designers in {area.name}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <LastCTA />
      </div>
    </>
  );
};

export default LocationHome;

