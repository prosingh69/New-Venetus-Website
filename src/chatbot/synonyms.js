// Multi-word phrases are rewritten into a single canonical token before tokenizing.
// Order matters: more specific phrases come first.
export const PHRASES = [
  [/\b(one|1)\s*(bhk|bedroom|bed room|bed)s?\b/g, '1bhk'],
  [/\b(two|2)\s*(bhk|bedroom|bed room|bed)s?\b/g, '2bhk'],
  [/\b(three|3)\s*(bhk|bedroom|bed room|bed)s?\b/g, '3bhk'],
  [/\b(four|4)\s*(bhk|bedroom|bed room|bed)s?\b/g, '4bhk'],
  [/\b3\s*d\b|\b2\s*d\b/g, 'design3d'],
  [/\bhow much\b|\bkitna\b/g, 'price'],
  [/\bhow (long|many (days|weeks|months)|fast|quick(ly)?|soon)\b|\bkitne din\b/g, 'duration'],
  [/\b(opening|working|office|business) (hours?|time|timings?)\b|\btimings?\b|\bwhat time\b|\bopen on\b/g, 'hours'],
  [/\bhidden (cost|charge|fee|price)s?\b|\bextra (cost|charge|fee)s?\b/g, 'hidden price'],
  [/\bafter[- ]?sales?\b|\bpost[- ]?(handover|installation|sales?|delivery)\b/g, 'support'],
  [/\bmodular kitchens?\b/g, 'kitchen'],
  [/\bhome (theat(er|re)|cinema)s?\b|\btheat(er|re) rooms?\b/g, 'theatre'],
  [/\bhome offices?\b|\bwork from home\b|\bstudy rooms?\b/g, 'homeoffice'],
  [/\b(who|what) is venetus\b|\babout (venetus|your company|the company|ur company)\b/g, 'company'],
  [/\b(show|see)( me)? (your|ur|some) (work|projects|designs)\b|\b(your|ur) (previous|past) work\b/g, 'portfolio'],
  [/\bbefore (execution|building|we build|you build|construction|starting)\b/g, 'design3d'],
  [/\bwalk[- ]in( closets?)?\b/g, 'wardrobe'],
  [/\bliving rooms?\b|\bdrawing rooms?\b|\btv (unit|lounge|room)s?\b/g, 'living'],
  [/\bdining rooms?\b|\bdining areas?\b/g, 'dining'],
  [/\b(full|complete|whole|entire|end to end) (home|house|flat|apartment|interiors?)\b|\bturn ?key\b/g, 'turnkey'],
  [/\bfalse ceilings?\b/g, 'ceiling'],
  [/\bin[- ]house\b/g, 'inhouse'],
  [/\b(who|what) are (you|u)\b|\b(your|ur) name\b|\bare (you|u) (a |an )?(bot|robot|human|real|ai|person)\b|\bwho is this\b/g, 'botidentity'],
  [/\b(talk|speak|chat|connect) (to|with) (a |an |the |your )?(human|person|agent|someone|executive|expert|designer|team|real person)\b|\bcall me back\b|\bcallback\b/g, 'human'],
  [/\bthank(s| you| u)\b|\bthx\b|\bthanku\b/g, 'thanks'],
  [/\bgood (morning|afternoon|evening|day)\b/g, 'hello'],
  [/\bsee (you|ya)\b|\bgood ?bye\b|\bbye ?bye\b/g, 'bye'],
  [/\bwhere (are|is) (you|u|your|ur|the|venetus)\b|\b(office|studio|showroom) (address|location)\b|\bwhere (are you|r u) located\b/g, 'address'],
  [/\b(visit|see|come to) (your |ur |the )?(office|studio|showroom|experience cent(er|re))\b/g, 'studio'],
  [/\b(site|home|house) visit\b|\bfree visit\b/g, 'consultation'],
  [/\bget in touch\b|\breach (you|out|u)\b|\bcontact (details|info|information|number)\b/g, 'contact'],
  [/\b(phone|mobile|contact|cell) (number|no)\b|\bcall (you|u)\b/g, 'phone'],
  [/\bemail (id|address)\b|\bmail id\b/g, 'email'],
  [/\b(do|does) (you|u|venetus) (work|operate|serve) in\b|\b(near|around) me\b|\bwhich (areas?|locations?|places?|cities)\b/g, 'location'],
  [/\bhow (do|does) (you|u|it|venetus) work\b|\bwhat (are )?(the )?steps\b/g, 'process'],
  [/\bwhy (should (i|we) )?(choose|pick|select|go with|hire|trust)\b|\bwhat makes (you|u|venetus) (different|special|better|unique)\b/g, 'whychoose'],
  [/\bwhat (do|does) (you|u|venetus) do\b|\bwhat (do|can) (you|u) (offer|provide)\b/g, 'services'],
  [/\b(your|ur) (designers?|team|architects?|staff|people)\b/g, 'team'],
  // "when was it founded" (a date) vs "who founded it" (a person)
  [/\b(how|since) (old|when|long have you been)\b|\bwhen (did|was) (you|u|venetus|the company|it) (start|started|founded|established)\b|\b(which|what) year\b|\bfounding (year|date)\b|\bestablished in\b/g, 'foundingdate'],
  [/\bwho (founded|started|established|owns|runs|created|made|built|is behind)\b/g, 'founder'],
  [/\bhow many (projects|homes|clients|customers)\b/g, 'projectcount'],
  [/\bsocial media\b/g, 'social'],
  [/\bnot (happy|satisfied)\b|\bbad (experience|service)\b/g, 'complaint'],
]

// canonical token -> words that mean the same thing
export const SYNONYMS = {
  price: ['cost', 'costs', 'pricing', 'prices', 'rate', 'rates', 'charge', 'charges', 'budget', 'budgets', 'expensive', 'cheap', 'affordable', 'fee', 'fees', 'money', 'pay', 'paying', 'lakh', 'lakhs', 'rupees', 'inr', 'amount', 'spend', 'investment', 'range'],
  quote: ['quotation', 'quotations', 'estimate', 'estimates', 'estimation'],
  duration: ['time', 'timeline', 'timelines', 'days', 'weeks', 'months', 'deadline', 'delivery', 'deliver', 'completion', 'complete', 'finish', 'handover', 'takes', 'take'],
  warranty: ['guarantee', 'guaranteed', 'guarantees', 'warranties', 'warrenty'],
  support: ['maintenance', 'repair', 'repairs', 'servicing', 'aftercare'],
  material: ['materials', 'brand', 'brands', 'quality'],
  plywood: ['ply', 'wood', 'woodwork', 'bwr', 'bwp', 'marine', 'mdf'],
  hardware: ['hinges', 'hinge', 'fittings', 'fitting', 'hettich', 'hafele', 'blum', 'german'],
  paint: ['paints', 'painting', 'asian', 'berger', 'nippon'],
  flooring: ['floor', 'floors', 'tiles', 'tile', 'kajaria', 'somany'],
  lighting: ['light', 'lights', 'lamp', 'lamps', 'philips', 'havells', 'crompton'],
  fixture: ['fixtures', 'jaquar', 'hindware', 'cera', 'sanitary', 'taps'],
  contact: ['reach', 'connect', 'enquiry', 'inquiry', 'enquire', 'inquire'],
  phone: ['call', 'calling', 'number', 'mobile', 'telephone', 'ring'],
  email: ['mail', 'gmail', 'emails'],
  whatsapp: ['wa', 'whatsup', 'whatapp', 'watsapp'],
  consultation: ['consult', 'consulting', 'consultations', 'appointment', 'meeting', 'meet', 'book', 'booking', 'schedule', 'demo'],
  location: ['area', 'areas', 'locality', 'localities', 'place', 'places', 'city', 'cities', 'serve', 'cover', 'operate', 'nearby', 'locations'],
  kitchen: ['kitchens', 'cooking', 'chimney', 'quartz', 'countertop', 'countertops'],
  hours: ['weekend', 'weekends', 'saturday', 'sunday', 'holiday', 'holidays', 'closed'],
  complaint: ['complain', 'unhappy', 'disappointed', 'problem', 'problems', 'issue', 'issues'],
  furniture: ['furnitures', 'sofa', 'table', 'tables', 'console', 'consoles', 'furnishing', 'furnishings'],
  bedroom: ['bedrooms', 'master', 'kids'],
  wardrobe: ['wardrobes', 'closet', 'closets', 'almirah', 'cupboard', 'cupboards', 'storage'],
  living: ['hall', 'lounge'],
  bathroom: ['bathrooms', 'washroom', 'washrooms', 'toilet', 'vanity', 'restroom'],
  dining: ['crockery'],
  foyer: ['entrance', 'entryway', 'entry', 'shoe'],
  homeoffice: ['study', 'workspace', 'workstation'],
  commercial: ['office', 'offices', 'shop', 'shops', 'retail', 'showroom', 'cafe', 'restaurant', 'business', 'corporate', 'hospitality', 'boutique'],
  villa: ['villas', 'bungalow', 'duplex', 'independent', 'estate'],
  apartment: ['flat', 'flats', 'apartments'],
  penthouse: ['penthouses'],
  package: ['packages', 'plan', 'plans', 'bundle', 'deal'],
  hello: ['hi', 'hey', 'hii', 'hiii', 'hlo', 'helo', 'hellow', 'namaste', 'greetings', 'yo', 'hola'],
  portfolio: ['project', 'projects', 'gallery', 'photos', 'photo', 'pictures', 'images', 'sample', 'samples', 'past', 'previous'],
  review: ['reviews', 'testimonial', 'testimonials', 'feedback', 'rating', 'ratings', 'client', 'clients', 'customer', 'customers'],
  video: ['videos', 'walkthrough', 'reel', 'reels'],
  social: ['instagram', 'insta', 'facebook', 'linkedin', 'youtube'],
  team: ['staff', 'architect', 'architects', 'planner'],
  founder: ['founders', 'founded', 'cofounder', 'owner', 'owners', 'owns', 'ceo', 'yashwanth', 'yashwant', 'yashvanth', 'yeshwanth'],
  company: ['firm', 'yourself', 'history', 'story', 'background'],
  services: ['service', 'specialise', 'specialize', 'specialty', 'speciality'],
  experience: ['experienced', 'expertise', 'years'],
  renovation: ['renovate', 'remodel', 'remodelling', 'remodeling', 'makeover', 'refurbish', 'revamp', 'upgrade'],
  landscape: ['garden', 'outdoor', 'balcony', 'patio', 'terrace', 'deck', 'landscaping'],
  design3d: ['render', 'renders', 'rendering', 'visualization', 'visualisation', 'preview', 'layout', 'layouts'],
  custom: ['customise', 'customize', 'customised', 'customized', 'customization', 'customisation', 'personalise', 'personalize', 'personalized', 'personalised', 'tailor', 'tailored', 'bespoke'],
  process: ['steps', 'step', 'procedure', 'workflow', 'method', 'stages', 'stage'],
  quality: ['qc', 'inspection', 'check', 'checks'],
  inhouse: ['factory', 'manufacturing', 'manufacture', 'fabrication'],
  permit: ['permits', 'permission', 'permissions', 'approval', 'approvals', 'supervision', 'supervise', 'management', 'manage'],
  thanks: ['thank', 'thankyou', 'ty', 'cheers'],
  bye: ['goodbye', 'cya', 'tata'],
  human: ['agent', 'executive', 'representative'],
}

// Words that carry no meaning for matching. Brand / city words are here too,
// because every question on this site is implicitly about Venetus in Bangalore.
export const STOPWORDS = new Set(`
a an the is are am was were be been being do does did doing can could would should will shall may might must
i me my mine myself we us our ours you your yours u ur it its this that these those there here
of in on at to for from with by about as and or but if so then than too also into onto over under
what whats which who whom whose when where why how hows
please pls plz kindly tell know want wanna need like get give show share let lets see find
any some much many more most just really very okay ok yes yeah yep no nope sure sir madam mam maam bro bhai dear
have has had having got
interior interiors venetus design designs designing designer designers decor decoration
bangalore bengaluru blr karnataka india
home homes house houses room rooms space spaces work working done make making
offer offers offering provide provides providing available availability
good great nice awesome cool fine wow hmm hm ah oh
im ive id dont doesnt cant wont isnt arent
type kind sort option options thing things info information detail details
use used using look looking searching search interested wish love help required require requirement requirements
regarding related planning idea ideas suggest suggestion suggestions best top leading new own currently
buy bought purchase purchased now today tomorrow tonight right soon guy guys folks
execution execute executed build building built construction
`.split(/\s+/).filter(Boolean))

// Small-talk tokens: ignored whenever the message also contains a real question.
export const SOFT_TOKENS = new Set(['hello', 'thanks', 'bye'])
