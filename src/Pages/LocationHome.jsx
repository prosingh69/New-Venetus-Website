import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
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

  return (
    <>
      <Helmet prioritizeSeoTags>
        <title>{locConfig.title}</title>
        <meta name="description" content={locConfig.desc} />
        <meta
          name="keywords"
          content={`interior designers in ${locConfig.name}, interior design ${locConfig.name}, home decor ${locConfig.name}, modular kitchen ${locConfig.name}, Venetus Interior`}
        />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={locConfig.title} />
        <meta property="og:description" content={locConfig.desc} />
        <meta property="og:url" content={canonicalUrl} />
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

        {/* Final CTA */}
        <LastCTA />
      </div>
    </>
  );
};

export default LocationHome;

