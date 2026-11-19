// Everything the assistant is allowed to say. Answers come from the site's own content
// (src/data), so updating a price or FAQ on the site updates the assistant too.
//
// Entry shape:
//   id        unique key
//   label     short chip text (also matched as a question)
//   questions ways a visitor might ask it
//   answer    text shown to the visitor ("• " lines render as bullets)
//   links     [{ label, to }] internal site links
//   actions   'consultation' | 'whatsapp' | 'call' | 'email'
//   followUps ids of entries offered as next-question chips
//   mood      avatar reaction: 'wave' | 'happy' (default 'happy')
import { company } from '../data/company.js'
import { homeFaqs, contactFaqs } from '../data/faqs.js'
import { packagesData } from '../data/packages.js'
import { servicesData } from '../data/services.js'
import { MaterialData } from '../data/materials.js'
import { stepsData } from '../data/process.js'
import { propertyItems } from '../data/properties.js'
import { locationsData } from '../data/locations.js'
import { TeamMemberData } from '../data/team.js'

const faq = (list, id) => {
  const item = list.find((f) => f.id === id)
  return item?.answer ?? item?.Answer ?? ''
}
const bullets = (items) => items.map((i) => `• ${i}`).join('\n')
const W = company.stats.warrantyYears
const founder = TeamMemberData.find((m) => m.Profession === 'Founder')
const founderFirstName = founder.Name.split(' ')[0]

const core = [
  {
    id: 'greeting',
    label: 'Hello',
    questions: ['hi', 'hello', 'hey there', 'good morning', 'namaste'],
    answer: `Hi there! I'm Veni, ${company.name}'s design assistant. I can tell you about our services, package prices, timelines, warranty, materials and the areas we cover in ${company.city}. What would you like to know?`,
    followUps: ['services', 'packages', 'timeline', 'consultation'],
    mood: 'wave',
  },
  {
    id: 'bot-identity',
    label: 'Who are you?',
    questions: ['who are you', 'what is your name', 'are you a bot', 'are you human', 'botidentity'],
    answer: `I'm Veni, the virtual design assistant for ${company.name}. I answer questions about our interiors, packages, process and services. For anything more detailed, I can connect you with our design team.`,
    followUps: ['company', 'services', 'human'],
    mood: 'wave',
  },
  {
    id: 'thanks',
    label: 'Thanks',
    questions: ['thanks', 'thank you', 'thanks a lot'],
    answer: 'You are most welcome! Is there anything else you would like to know about your interiors?',
    followUps: ['packages', 'consultation', 'portfolio'],
  },
  {
    id: 'bye',
    label: 'Bye',
    questions: ['bye', 'goodbye', 'see you'],
    answer: `Thanks for chatting with ${company.name}! Whenever you are ready, our team is just a message away.`,
    actions: ['whatsapp', 'consultation'],
    mood: 'wave',
  },
  {
    id: 'human',
    label: 'Talk to the team',
    questions: ['talk to a human', 'speak to a person', 'connect me with your team', 'call me back', 'human'],
    answer: `Of course! You can reach our design team directly:\n• Call: ${company.phone} (${company.hours})\n• WhatsApp: ${company.phone}\n• Or book a free consultation and we will call you back.`,
    actions: ['call', 'whatsapp', 'consultation'],
  },
  {
    id: 'company',
    label: `About ${company.name}`,
    questions: ['tell me about your company', 'who is venetus', 'what is venetus interior', 'about company', 'company background', 'your story', 'company history'],
    answer: `${company.name} crafts bespoke luxury homes and modern living spaces in ${company.city}. Founded by ${founder.Name} in ${company.startedYear}, we started with a simple mission: ${company.mission}.\n\nWe have completed ${company.stats.projectsCompleted} projects with ${company.stats.ongoingProjects} ongoing, and back our work with up to a ${W}-year warranty.`,
    links: [{ label: 'About us', to: '/about' }],
    followUps: ['why-choose', 'founder', 'portfolio'],
  },
  {
    id: 'experience',
    label: 'Experience & track record',
    questions: ['how experienced are you', 'how many years of experience', 'when did you start', 'when was the company founded', 'foundingdate', 'how many projects have you done', 'projectcount', 'track record', 'how old is your company'],
    answer: `Our team brings ${company.stats.experienceYears} years of interior design experience. ${company.name} started in ${company.startedYear}, and since then we have:\n• Completed ${company.stats.projectsCompleted} projects\n• ${company.stats.ongoingProjects} projects ongoing right now\n• Maintained ${company.stats.onTimeDelivery} on-time delivery`,
    links: [{ label: 'See our portfolio', to: '/portfolio' }],
    followUps: ['portfolio', 'reviews', 'why-choose'],
  },
  {
    id: 'founder',
    label: 'Who is the founder?',
    questions: [
      'who is the founder',
      'who founded venetus',
      'who founded the company',
      'who started venetus',
      'who owns venetus',
      'who is the owner',
      'who is the ceo',
      'founder',
      `who is ${founder.Name}`,
      founder.Name,
      `tell me about ${founderFirstName}`,
      `founder of ${company.name}`,
    ],
    answer: `${company.name} was founded by ${founder.Name}, who started the company in ${company.startedYear}. As Founder, ${founderFirstName} drives ${company.name} with a commitment to quality craftsmanship, modern aesthetics and seamless execution.\n\nThe company began with a simple mission: ${company.mission}.`,
    links: [{ label: 'Meet the team', to: '/about' }],
    followUps: ['team', 'company', 'consultation'],
  },
  {
    id: 'team',
    label: 'Our team',
    questions: ['who are your designers', 'team', 'meet the team', 'your architects', 'who works at venetus'],
    answer: `Meet some of the people behind ${company.name}:\n${bullets(TeamMemberData.map((m) => `${m.Name}, ${m.Profession}: ${m.Detail}`))}`,
    links: [{ label: 'Meet the team', to: '/about' }],
    followUps: ['founder', 'company', 'consultation'],
  },
  {
    id: 'why-choose',
    label: 'Why choose Venetus?',
    questions: ['why should i choose you', 'what makes you different', 'whychoose', 'why venetus', 'are you the best interior designers', 'benefits of choosing you'],
    answer: bullets([
      'Transparent pricing: detailed, itemised quotes with no hidden costs',
      'Quality: German fittings, in-house factory and premium certified materials',
      `Up to ${W}-year warranty with dedicated post-handover support`,
      `On-time delivery: ${company.stats.onTimeDelivery} on-time record and a 45-day handover guarantee`,
      'End-to-end turnkey execution: we handle everything from concept to installation',
      `Local ${company.city} expertise, from apartment space constraints to climate considerations`,
    ]),
    followUps: ['warranty', 'materials', 'hidden-costs'],
  },

  // ── Pricing ──
  {
    id: 'packages',
    label: 'Package prices',
    questions: ['what are your packages', 'price list', 'how much does interior cost', 'interior design cost', 'price', 'pricing', 'package', 'what is your budget range', 'rates for interiors', 'cost of interiors'],
    answer: `Here are our interior design packages for ${company.city} homes:\n${bullets(packagesData.map((p) => `${p.title}: ${p.priceRange}`))}\n\nPrices are indicative ranges. Your exact, itemised quote is shared after a free consultation, with zero hidden fees.`,
    links: [{ label: 'View all packages', to: '/services' }],
    actions: ['consultation'],
    followUps: ['package-2bhk', 'package-3bhk', 'hidden-costs', 'quote'],
  },
  {
    id: 'starting-price',
    label: 'Starting price',
    // 1 BHK questions land here too: packages start from 2 BHK.
    questions: ['starting price', 'minimum budget', 'cheapest package', 'lowest price', 'small flat budget', '1bhk', '1bhk price', 'cost of 1bhk interior', '1bhk package'],
    answer: `Our packages start with the Premium 2 BHK at ${packagesData.find((p) => p.id === '2bhk')?.priceRange}.\n\nFor other or unique spaces, we offer a Custom Setup, priced on a custom quote after a free consultation.`,
    links: [{ label: 'View packages', to: '/services' }],
    actions: ['consultation'],
    followUps: ['packages', 'quote'],
  },
  {
    id: 'hidden-costs',
    label: 'Any hidden costs?',
    questions: ['are there hidden costs', 'hidden price', 'any extra charges', 'is pricing transparent', 'will the price increase later', 'transparent pricing'],
    answer: `${faq(homeFaqs, 7)} Material brands and grades are clearly specified in every quote.`,
    followUps: ['quote', 'materials', 'packages'],
  },
  {
    id: 'quote',
    label: 'Get a quote',
    questions: ['how do i get a quote', 'free estimate', 'quote', 'quotation', 'can you give me an estimate', 'is the estimate free'],
    answer: `${faq(homeFaqs, 1)}\n\nShare your requirements through a free consultation and we will prepare a transparent, itemised quotation for you.`,
    actions: ['consultation', 'whatsapp'],
    followUps: ['packages', 'hidden-costs'],
  },
  {
    id: 'budget',
    label: 'Work within my budget?',
    questions: ['can you work within my budget', 'my budget is low', 'do you work within a specific budget', 'affordable interiors', 'budget friendly'],
    answer: `${faq(contactFaqs, 4)} Tell us your budget in a free consultation and our designers will plan the best scope for it.`,
    actions: ['consultation'],
    followUps: ['packages', 'hidden-costs'],
  },

  // ── Consultation & contact ──
  {
    id: 'consultation',
    label: 'Book free consultation',
    questions: ['book a consultation', 'is consultation free', 'consultation fee', 'how do i get started', 'site visit', 'schedule a meeting', 'book appointment', 'free consultation', 'consultation', 'i want to start my project', 'hire you'],
    answer: `${faq(contactFaqs, 3)}\n\n${faq(contactFaqs, 6)}`,
    actions: ['consultation', 'whatsapp'],
    followUps: ['process', 'packages'],
  },
  {
    id: 'contact',
    label: 'Contact details',
    questions: ['contact details', 'how can i contact you', 'phone number', 'email', 'whatsapp number', 'contact', 'phone', 'call you', 'get in touch'],
    answer: `You can reach ${company.name} here:\n• Phone / WhatsApp: ${company.phone}\n• Email: ${company.email} (${company.emailResponse.toLowerCase()})\n• Hours: ${company.hours}`,
    links: [{ label: 'Contact page', to: '/contact' }],
    actions: ['call', 'whatsapp', 'email'],
    followUps: ['address', 'consultation'],
  },
  {
    id: 'hours',
    label: 'Working hours',
    questions: ['what are your working hours', 'hours', 'are you open on sunday', 'timings', 'when are you open'],
    answer: `Our team is available ${company.hours}. You can message us on WhatsApp any time and we will get back to you.`,
    actions: ['call', 'whatsapp'],
    followUps: ['contact', 'consultation'],
  },
  {
    id: 'address',
    label: 'Where are you located?',
    questions: ['where are you located', 'address', 'office address', 'studio', 'can i visit your office', 'visit studio', 'where is your office'],
    answer: `Our flagship studio is in ${company.address}. ${company.studio} Book a consultation and we will share the details.`,
    actions: ['consultation', 'call'],
    followUps: ['areas', 'contact'],
  },
  {
    id: 'social',
    label: 'Social media',
    questions: ['instagram', 'social media', 'youtube channel', 'facebook page', 'linkedin', 'social'],
    answer: `Follow ${company.name} for project reveals and design ideas:\n${bullets(company.socials.map((s) => s.name))}\n\nYou'll find the links at the bottom of every page.`,
    links: [{ label: 'Watch our videos', to: '/videos' }],
    followUps: ['portfolio', 'videos'],
  },

  // ── Timeline, warranty, quality ──
  {
    id: 'timeline',
    label: 'How long does it take?',
    questions: ['how long does a project take', 'duration', 'timeline', 'how many days', 'delivery time', 'when will my home be ready', 'handover time', 'project completion time', 'how long for 2bhk', 'how long for 3bhk', 'kitchen duration', 'bedroom duration'],
    answer: `${faq(homeFaqs, 4)} We back this with a 45-day handover guarantee and a ${company.stats.onTimeDelivery} on-time delivery record.\n\nSingle-room projects such as a kitchen or bedroom usually take 4-8 weeks, depending on scope and customisation.`,
    followUps: ['process', 'warranty', 'packages'],
  },
  {
    id: 'warranty',
    label: 'Warranty',
    questions: ['do you provide a warranty', 'warranty', 'guarantee', 'how many years warranty', 'warranty period', 'what does the warranty cover'],
    answer: `${faq(homeFaqs, 6)}\n\nThe warranty covers modular woodwork and German hardware fittings.`,
    followUps: ['support', 'materials'],
  },
  {
    id: 'support',
    label: 'After-handover support',
    questions: ['post handover support', 'support', 'maintenance', 'after sales service', 'repairs after installation', 'what if something breaks'],
    answer: faq(contactFaqs, 5),
    actions: ['whatsapp'],
    followUps: ['warranty', 'contact'],
  },
  {
    id: 'quality',
    label: 'Quality checks',
    questions: ['how do you ensure quality', 'quality check', 'inhouse factory', 'do you have a factory', 'manufacturing', 'quality control'],
    answer: `Every project goes through factory fabrication in our in-house facility, clean on-site assembly and a 100+ point quality check before handover. That is why we can offer up to a ${W}-year warranty.`,
    followUps: ['materials', 'warranty', 'process'],
  },
  {
    id: 'project-management',
    label: 'Permits & project management',
    questions: ['do you handle permits', 'permit', 'project management', 'site supervision', 'who manages the project', 'approval'],
    answer: faq(homeFaqs, 5),
    followUps: ['process', 'timeline'],
  },

  // ── Design & process ──
  {
    id: 'process',
    label: 'Our design process',
    questions: ['what is your process', 'process', 'how do you work', 'steps', 'design process', 'how does it work', 'what are the steps'],
    answer: `Our process has ${stepsData.length} simple steps:\n${stepsData.map((s, i) => `${i + 1}. ${s.title}: ${s.description}`).join('\n')}`,
    links: [{ label: 'See our process', to: '/process' }],
    followUps: ['design-3d', 'timeline', 'consultation'],
  },
  {
    id: 'design-3d',
    label: '3D design preview',
    questions: ['do you provide 3d design', 'design3d', 'can i see the design before', '3d renders', 'preview the design', 'visualization', '2d layout'],
    answer: 'Yes. We take laser-accurate measurements and create photorealistic 3D renders, so you can preview every texture, colour and light before we build anything. Realistic 2D/3D layouts are part of our design service.',
    followUps: ['customisation', 'process'],
  },
  {
    id: 'customisation',
    label: 'Can I customise?',
    questions: ['can i customize my design', 'custom', 'is the design personalised', 'customization', 'can i choose my own design'],
    answer: `${faq(homeFaqs, 2)}\n\nFor unique spaces we also offer a Custom Setup: tailored layouts, custom built-ins and curated materials, priced on a custom quote.`,
    followUps: ['design-3d', 'materials'],
  },
  {
    id: 'materials',
    label: 'Materials & brands',
    questions: ['what materials do you use', 'material', 'which brands do you use', 'material quality', 'what brands', 'material transparency', ...MaterialData.map((m) => `${m.Name} brands`)],
    answer: `${faq(homeFaqs, 3)}\n\nOur certified brands:\n${bullets(MaterialData.map((m) => `${m.Name}: ${m.Brands.join(', ')} (${m.Grades})`))}`,
    links: [{ label: 'Material details', to: '/process' }],
    followUps: ['warranty', 'quality'],
  },

  // ── Services ──
  {
    id: 'services',
    label: 'Our services',
    questions: ['what services do you offer', 'services', 'what do you do', 'what can you design', 'list of services', 'do you do interiors'],
    answer: `We design and execute complete interiors across ${company.city}:\n${bullets(servicesData.map((s) => s.title))}\n\nWe also take on commercial interiors, home theatres, renovations and outdoor/landscape design.`,
    links: [{ label: 'View services', to: '/services' }],
    followUps: ['service-4', 'service-9', 'commercial', 'packages'],
  },
  {
    id: 'property-types',
    label: 'Property types',
    questions: ['what type of properties do you work on', 'apartment', 'villa', 'penthouse', 'do you do villas', 'apartment interiors', 'villa interiors', 'flat interiors'],
    answer: bullets(propertyItems.map((p) => `${p.title}: ${p.description}`)),
    links: [{ label: 'View portfolio', to: '/portfolio' }],
    followUps: ['package-luxe', 'packages'],
  },
  {
    id: 'renovation',
    label: 'Home renovation',
    questions: ['do you do renovation', 'renovation', 'can you remodel my old house', 'makeover of existing home', 'renovate my kitchen'],
    answer: 'Yes. We overhaul existing spaces to modernise them and improve functionality, from single-room makeovers to complete home transformations with custom wardrobes and tailored finishes.',
    actions: ['consultation'],
    followUps: ['services', 'quote'],
  },
  {
    id: 'theatre',
    label: 'Home theatre',
    questions: ['do you design home theatre', 'theatre', 'home cinema room', 'media room'],
    answer: 'Yes, home theatre interiors are one of our services. Share your room size and requirements in a free consultation and our designers will plan it for you.',
    actions: ['consultation'],
    followUps: ['services', 'design-3d'],
  },
  {
    id: 'furniture',
    label: 'Custom furniture',
    questions: ['do you make furniture', 'furniture', 'custom furniture', 'bespoke furniture', 'dining table', 'tv console'],
    answer: 'Yes. Bespoke furniture is part of our interiors, from custom dining tables and living room consoles to wardrobes and built-ins, made with 100% in-house manufacturing.',
    actions: ['consultation'],
    followUps: ['materials', 'service-1', 'service-5'],
  },
  {
    id: 'ceiling',
    label: 'False ceiling',
    questions: ['do you do false ceiling', 'ceiling', 'false ceiling design', 'ceiling lights', 'lighting design'],
    answer: `Yes. False ceilings and lighting are part of our packages. For example, the Premium 2 BHK includes a false ceiling with warm profile lighting, and the Premium 4 BHK includes acoustic designer ceilings. For lighting we use ${MaterialData.find((m) => m.Name === 'Lighting')?.Brands.join(', ') ?? 'premium brands'}.`,
    followUps: ['packages', 'materials'],
  },
  {
    id: 'complaint',
    label: 'Report an issue',
    questions: ['i have a complaint', 'complaint', 'i am not happy with the work', 'there is a problem in my project', 'issue with installation'],
    answer: `I'm sorry to hear that. Please share the details with our team directly so they can resolve it quickly:\n• Call / WhatsApp: ${company.phone}\n• Email: ${company.email}\n\nWork covered under our warranty includes dedicated post-handover support.`,
    actions: ['call', 'whatsapp', 'email'],
    followUps: ['warranty', 'support'],
  },
  {
    id: 'landscape',
    label: 'Outdoor & landscape',
    questions: ['do you do landscape design', 'landscape', 'garden design', 'balcony design', 'outdoor', 'terrace'],
    answer: 'Yes. We extend our design services to outdoor spaces such as gardens, patios and decks, using weather-resistant finishes.',
    actions: ['consultation'],
    followUps: ['services'],
  },

  // ── Proof ──
  {
    id: 'portfolio',
    label: 'See past projects',
    questions: ['show me your work', 'portfolio', 'past projects', 'photos of your projects', 'gallery', 'can i see samples', 'completed projects'],
    answer: `We have completed ${company.stats.projectsCompleted} projects across ${company.city}, from apartments to luxury villas. Take a look at our portfolio and project videos.`,
    links: [
      { label: 'Portfolio', to: '/portfolio' },
      { label: 'Videos', to: '/videos' },
    ],
    followUps: ['reviews', 'areas'],
  },
  {
    id: 'reviews',
    label: 'Client reviews',
    questions: ['client reviews', 'review', 'testimonials', 'what do customers say', 'feedback', 'are your clients happy', 'ratings'],
    answer: 'Families across Bangalore trust us with their homes. Read and watch what our clients say on our testimonials page.',
    links: [{ label: 'Client reviews', to: '/testimonial' }],
    followUps: ['portfolio', 'why-choose'],
  },
  {
    id: 'videos',
    label: 'Project videos',
    questions: ['videos', 'project video', 'walkthrough video', 'reels'],
    answer: 'You can watch walkthroughs of our completed homes on our videos page.',
    links: [{ label: 'Watch videos', to: '/videos' }],
    followUps: ['portfolio', 'reviews'],
  },
]

// One entry per design service, generated from the Services section.
const serviceExtras = {
  'Living Room Interiors': ['living room design', 'living', 'tv unit', 'hall interior'],
  'Bedroom Interiors': ['bedroom design', 'bedroom', 'master bedroom', 'kids bedroom'],
  'Bathroom Interiors': ['bathroom design', 'bathroom', 'vanity unit', 'washroom'],
  'Modular Kitchen Design': ['modular kitchen', 'kitchen', 'kitchen design', 'kitchen price'],
  'Dining Room Interiors': ['dining room', 'dining', 'crockery unit', 'bar counter'],
  'Foyer & Entrance Design': ['foyer', 'entrance design', 'shoe rack', 'entryway'],
  'Home Office & Study Interiors': ['home office', 'study room', 'work from home setup'],
  'Wardrobes & Custom Storage': ['wardrobe', 'wardrobe design', 'walk in closet', 'storage solutions'],
  'Complete Home Transformation': ['full home interior', 'turnkey', 'complete home interiors', 'end to end interiors'],
}
const services = servicesData.map((s) => ({
  id: `service-${s.id}`,
  label: s.title,
  questions: [s.title, ...(serviceExtras[s.title] ?? [])],
  answer: `${s.description}\n\nIt is fully customised for your home and previewed in 3D before we build. Pricing depends on your space and material choices, and you get an itemised quote after a free consultation.`,
  links: [{ label: 'View services', to: '/services' }],
  actions: ['consultation'],
  followUps: ['packages', 'design-3d', 'quote'],
}))

// One entry per package, generated from the Packages section.
const packageExtras = {
  '2bhk': ['2bhk', '2bhk price', 'cost of 2bhk interior', '2bhk package', '2bhk budget'],
  '3bhk': ['3bhk', '3bhk price', 'cost of 3bhk interior', '3bhk package', '3bhk budget'],
  '4bhk': ['4bhk', '4bhk price', 'cost of 4bhk interior', '4bhk package', '4bhk budget'],
  luxe: ['villa price', 'villa package', 'luxury villa interior cost', 'villa luxe', 'luxury package'],
  custom: ['custom setup price', 'custom package', 'custom quote'],
  'commercial-studio': ['commercial', 'office interior', 'commercial interior design', 'commercial projects', 'shop interior', 'retail design', 'commercial price', 'studio space'],
}
const packages = packagesData.map((p) => ({
  id: p.id === 'commercial-studio' ? 'commercial' : `package-${p.id}`,
  label: p.title,
  questions: [p.title, ...(packageExtras[p.id] ?? [])],
  answer: `${p.title}: ${p.priceRange}\n${p.scope}\n\nThis is an indicative range. Your exact itemised quote is shared after a free consultation.`,
  links: [{ label: 'View packages', to: '/services' }],
  actions: ['consultation'],
  followUps: ['packages', 'timeline', 'hidden-costs'],
}))

// One entry per service area, generated from the location landing pages.
// Some areas have several URL slugs with the same name; keep the first.
const uniqueAreas = Object.entries(locationsData).filter(
  ([, loc], i, all) => all.findIndex(([, other]) => other.name === loc.name) === i,
)
const locations = uniqueAreas.map(([slug, loc]) => ({
  id: `area-${slug}`,
  label: `Interiors in ${loc.name}`,
  questions: [loc.name, `interior designers in ${loc.name}`, `do you work in ${loc.name}`],
  strictQuestions: loc.apartments,
  answer: `Yes, we actively work in ${loc.name}! ${loc.secondHeroStatement}\n\nCommunities we work around: ${loc.apartments.join(', ')}.`,
  links: [{ label: `Interiors in ${loc.name}`, to: `/interior-designers-in-${slug}` }],
  actions: ['consultation'],
  followUps: ['portfolio', 'packages'],
}))

const areas = {
  id: 'areas',
  label: 'Areas we serve',
  questions: ['which areas do you serve', 'location', 'do you work in my area', 'service areas', 'interior designers near me', 'where do you work', 'which locations do you cover'],
  answer: `We work across ${company.city}, including:\n${bullets(uniqueAreas.map(([, l]) => l.name))}\n\nDon't see your area? Ask us, we likely cover it.`,
  actions: ['consultation', 'whatsapp'],
  followUps: ['portfolio', 'consultation'],
}

export const knowledge = [...core, ...services, ...packages, areas, ...locations]

// Shown when the chat opens and after an out-of-scope question.
export const starterTopics = ['packages', 'services', 'timeline', 'warranty', 'consultation']

export const welcomeMessage = `Hi! I'm Veni, your design assistant at ${company.name}. Ask me anything about our interiors, packages, process or warranty.`

export const fallbackMessage = `Sorry, I don't have information on that. I can only help with questions about ${company.name}: our services, packages, process, materials, warranty and the areas we serve. For anything else, our design team is happy to help on WhatsApp.`

export const clarifyMessage = "I'm not completely sure what you mean. Did you mean one of these?"

export const emptyMessage = 'Could you tell me a little more? For example, ask about package prices, timelines or our warranty.'
