import { db, pool, artisansTable, productsTable, experiencesTable, eventsTable, usersTable } from '@workspace/db';
import { createHash } from 'crypto';

function hashPassword(password: string): string {
  return createHash('sha256').update(password + 'gg_salt_2024').digest('hex');
}

const UNSPLASH_GORILLA = 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800&q=80';
const UNSPLASH_FOREST = 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80';
const UNSPLASH_VILLAGE = 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800&q=80';
const UNSPLASH_CULTURE = 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800&q=80';
const UNSPLASH_CRAFT1 = 'https://images.unsplash.com/photo-1509392301236-c63b9d2d2e78?w=800&q=80';
const UNSPLASH_CRAFT2 = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80';
const UNSPLASH_DANCE  = 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=80';
const UNSPLASH_DRUMS  = 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80';
const UNSPLASH_BASKET = 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80';
const UNSPLASH_TEXTILE= 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80';
const UNSPLASH_JEWELRY= 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80';
const UNSPLASH_WOOD   = 'https://images.unsplash.com/photo-1550601977-82f35d360ad4?w=800&q=80';
const UNSPLASH_COFFEE = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80';
const UNSPLASH_POTTERY= 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80';
const UNSPLASH_PERSON1= 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&q=80';
const UNSPLASH_PERSON2= 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80';
const UNSPLASH_PERSON3= 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80';
const UNSPLASH_PERSON4= 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80';
const UNSPLASH_HILLS  = 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800&q=80';
const UNSPLASH_MARKET = 'https://images.unsplash.com/photo-1541535650810-10d26f5c2ab3?w=800&q=80';

async function seed() {
  console.log('🌱 Starting seed...');

  // Clear existing data (order matters for FK)
  await db.delete(eventsTable);
  await db.delete(productsTable);
  await db.delete(experiencesTable);
  await db.delete(artisansTable);
  await db.delete(usersTable);
  console.log('🗑  Cleared existing data');

  // Users
  const users = await db.insert(usersTable).values([
    { name: 'Super Admin', email: 'super_admin@gorillaguardians.rw', passwordHash: hashPassword('password123'), role: 'super_admin' },
    { name: 'Admin User',  email: 'admin@gorillaguardians.rw',       passwordHash: hashPassword('password123'), role: 'admin' },
    { name: 'Staff Member',email: 'staff@gorillaguardians.rw',        passwordHash: hashPassword('password123'), role: 'staff' },
    { name: 'Amahoro Craft Studio', email: 'artisan@gorillaguardians.rw', passwordHash: hashPassword('password123'), role: 'artisan' },
    { name: 'Jean-Pierre Habimana', email: 'customer@gorillaguardians.rw', passwordHash: hashPassword('password123'), role: 'customer' },
  ]).returning();
  console.log(`👥 Seeded ${users.length} users`);

  // Artisans
  const artisans = await db.insert(artisansTable).values([
    {
      name: 'Amahoro Craft Studio',
      specialty: 'Traditional Basket Weaving',
      bio: 'Amahoro, meaning "peace" in Kinyarwanda, has been weaving traditional Rwandan baskets for over 20 years. Her intricate imigongo and agaseke designs tell stories of Rwandan heritage passed through generations. Each piece takes 2–4 weeks to complete using locally sourced papyrus and sisal.',
      avatar: UNSPLASH_PERSON3,
      coverImage: UNSPLASH_BASKET,
      location: 'Musanze, Northern Province',
      yearsActive: 20,
    },
    {
      name: 'Emmanuel Nkurunziza',
      specialty: 'Wood Carving & Sculpture',
      bio: 'Emmanuel is a master wood carver who transforms locally sourced Umuyove and Umurembe wood into stunning sculptures of wildlife and cultural motifs. Trained under his grandfather in Huye, he now runs a workshop employing 8 local youth artisans.',
      avatar: UNSPLASH_PERSON2,
      coverImage: UNSPLASH_WOOD,
      location: 'Huye, Southern Province',
      yearsActive: 15,
    },
    {
      name: 'Uwimana Jewelry Collective',
      specialty: 'Handcrafted Jewelry',
      bio: 'A women-led cooperative of 12 jewelers based in Kigali, creating contemporary pieces inspired by ancient Rwandan royal jewelry traditions. They use recycled metals, local semi-precious stones, and ethical sourcing practices.',
      avatar: UNSPLASH_PERSON1,
      coverImage: UNSPLASH_JEWELRY,
      location: 'Kigali, Kiyovu',
      yearsActive: 8,
    },
    {
      name: 'Gahigi Pottery House',
      specialty: 'Traditional & Modern Ceramics',
      bio: 'Gahigi blends ancient Rwandan pottery techniques with contemporary design. His studio in Nyagatare has become a cultural hub where visitors can watch traditional uduhu pots being crafted using methods unchanged for centuries.',
      avatar: UNSPLASH_PERSON4,
      coverImage: UNSPLASH_POTTERY,
      location: 'Nyagatare, Eastern Province',
      yearsActive: 12,
    },
  ]).returning();
  console.log(`🎨 Seeded ${artisans.length} artisans`);

  // Experiences
  const experiences = await db.insert(experiencesTable).values([
    {
      title: 'Mountain Gorilla Trekking Adventure',
      description: 'Embark on a life-changing encounter with endangered mountain gorillas in Volcanoes National Park. Led by expert trackers and conservationists, this once-in-a-lifetime trek takes you through misty bamboo forests to spend a magical hour with a habituated gorilla family. Your permit fee directly funds gorilla conservation programs.',
      price: '1500.00',
      duration: '6–8 hours',
      category: 'Gorilla Trekking',
      images: [UNSPLASH_GORILLA, UNSPLASH_FOREST, UNSPLASH_HILLS],
      maxGuests: 8,
      location: 'Volcanoes National Park, Kinigi',
      guideInfo: 'All treks are led by certified Rwanda Development Board trackers with 10+ years of experience. Groups are limited to 8 people to minimize impact on the gorilla families.',
      included: ['Park permit', 'Expert tracker & guide', 'Walking poles', 'Porter service', 'Conservation briefing', 'Certificate of completion'],
      available: true,
    },
    {
      title: 'Inganzo Ngali Cultural Dance & Drumming',
      description: 'Experience the heartbeat of Rwanda through traditional Intore warrior dance and Ingoma drumming performed by the renowned Inganzo Ngali troupe. After the performance, join a hands-on workshop where you\'ll learn the powerful rhythms of Rwandan drums and the graceful moves of Intore dance under master performers.',
      price: '45.00',
      duration: '3 hours',
      category: 'Dance & Music',
      images: [UNSPLASH_DANCE, UNSPLASH_DRUMS, UNSPLASH_CULTURE],
      maxGuests: 20,
      location: 'Gorilla Village Cultural Center, Kinigi',
      guideInfo: 'Performances led by Jean-Baptiste Nsabimana, 25-year veteran dancer and artistic director of the Inganzo Ngali cultural troupe.',
      included: ['Live performance (45 min)', 'Drumming workshop', 'Traditional costume photo opportunity', 'Refreshments', 'Cultural guide booklet'],
      available: true,
    },
    {
      title: 'Rwandan Village Homestay Experience',
      description: 'Spend a full day and evening with a welcoming Rwandan family in the village of Kinigi. Help prepare traditional dishes like isombe (cassava leaves) and brochettes over a wood fire, join community activities, and listen to elder storytelling by firelight. End with an overnight stay in a traditional thatched guesthouse if you choose.',
      price: '85.00',
      duration: 'Full day (9am–9pm)',
      category: 'Homestay',
      images: [UNSPLASH_VILLAGE, UNSPLASH_CULTURE, UNSPLASH_MARKET],
      maxGuests: 4,
      location: 'Kinigi Village, Northern Province',
      guideInfo: 'Hosted by the Mukamazimpaka family, who have welcomed guests for 12 years. Cultural guide Clementine translates and shares deep insights into Rwandan daily life.',
      included: ['Welcome ceremony', 'Cooking class', 'Community walk', 'Traditional lunch & dinner', 'Elder storytelling session', 'Optional overnight accommodation'],
      available: true,
    },
    {
      title: 'Agaseke Basket Weaving Workshop',
      description: 'Learn the ancient art of Rwandan basket weaving from master artisan Amahoro at her studio in Musanze. Agaseke baskets — with their distinctive geometric patterns in black and natural sisal — are UNESCO-recognized cultural treasures. You\'ll create your own small piece to take home, guided step-by-step by Amahoro herself.',
      price: '55.00',
      duration: '4 hours',
      category: 'Craft Workshop',
      images: [UNSPLASH_BASKET, UNSPLASH_CRAFT1, UNSPLASH_TEXTILE],
      maxGuests: 10,
      location: 'Amahoro Craft Studio, Musanze',
      guideInfo: 'Led by Amahoro, a 20-year master weaver whose work has been exhibited in Paris and New York. She is also a community trainer supporting 40 local women weavers.',
      included: ['All materials', 'Expert instruction', 'Completed basket to take home', 'Traditional Rwandan tea', 'Studio tour'],
      available: true,
    },
    {
      title: 'Thousand Hills Coffee Farm Tour',
      description: 'Rwanda is home to some of the world\'s finest specialty coffee. Visit a family-owned coffee plantation on the slopes of the Virunga volcanoes, learn about the full journey from seed to cup, and participate in the traditional wet-processing method. End with a guided cupping session comparing single-origin Rwanda coffees.',
      price: '40.00',
      duration: '3 hours',
      category: 'Cultural Experience',
      images: [UNSPLASH_COFFEE, UNSPLASH_HILLS, UNSPLASH_FOREST],
      maxGuests: 15,
      location: 'Virunga Coffee Estate, Musanze',
      guideInfo: 'Hosted by the Kayitesi family, 3rd-generation coffee growers and members of the Dukunde Kawa cooperative. Coffee sommelier Jean guides all tastings.',
      included: ['Plantation guided tour', 'Wet-processing demonstration', 'Coffee cupping session', 'Take-home 250g specialty coffee bag', 'Traditional breakfast'],
      available: true,
    },
    {
      title: 'Kigali City & Genocide Memorial Walk',
      description: 'Understand Rwanda\'s remarkable journey of reconciliation and transformation through a guided walk of Kigali — from the moving Kigali Genocide Memorial to the vibrant Kimironko Market, the artistic Inema Arts Center, and the modern city skyline. A story of resilience, healing, and hope told through the places that shaped it.',
      price: '60.00',
      duration: '5 hours',
      category: 'Cultural Experience',
      images: [UNSPLASH_MARKET, UNSPLASH_CULTURE, UNSPLASH_VILLAGE],
      maxGuests: 12,
      location: 'Kigali City Center',
      guideInfo: 'Led by Vestine, a licensed Kigali guide and survivor advocate who shares her personal story with extraordinary grace and strength.',
      included: ['Genocide Memorial entry & audio guide', 'Kimironko Market visit', 'Inema Arts Center visit', 'Local lunch at a neighborhood restaurant', 'Transportation within Kigali'],
      available: true,
    },
    {
      title: 'Birdwatching in Nyungwe Forest',
      description: 'Nyungwe Forest National Park is one of Africa\'s most important bird sanctuaries, home to over 300 species including 27 Albertine Rift endemics. This expert-led birdwatching experience takes you deep into ancient montane forest, with opportunities to spot the Rwenzori turaco, African green broadbill, and dozens of other spectacular species.',
      price: '120.00',
      duration: '7 hours',
      category: 'Nature & Wildlife',
      images: [UNSPLASH_FOREST, UNSPLASH_HILLS, UNSPLASH_GORILLA],
      maxGuests: 6,
      location: 'Nyungwe Forest National Park, Cyamudongo',
      guideInfo: 'Guided by Innocent, a certified ornithologist and 15-year Nyungwe expert who has contributed to Rwanda Bird Atlas research since 2010.',
      included: ['Park entrance fee', 'Expert ornithologist guide', 'Binoculars (if needed)', 'Checklist booklet', 'Packed lunch & water', 'Transport from Huye town'],
      available: true,
    },
    {
      title: 'Iby\'iwacu Cultural Village Day',
      description: 'Immerse yourself in the living culture of the Batwa — Rwanda\'s indigenous forest people — at Iby\'iwacu Cultural Village. Learn traditional hunting techniques, honey collecting, medicinal plant knowledge, fire-making, and healing rituals. The experience is co-created and led by Batwa community members, with all proceeds benefiting the community directly.',
      price: '75.00',
      duration: '4 hours',
      category: 'Community',
      images: [UNSPLASH_CULTURE, UNSPLASH_FOREST, UNSPLASH_VILLAGE],
      maxGuests: 15,
      location: 'Iby\'iwacu Cultural Village, Kinigi',
      guideInfo: 'Hosted and led entirely by Batwa community members. Your visit directly supports their economic independence and cultural preservation programs.',
      included: ['All cultural demonstrations', 'Traditional archery session', 'Honey tasting', 'Village meal', 'Photo opportunities', 'Community fund contribution'],
      available: true,
    },
  ]).returning();
  console.log(`🌿 Seeded ${experiences.length} experiences`);

  // Products
  const products = await db.insert(productsTable).values([
    {
      name: 'Large Agaseke Peace Basket',
      description: 'A stunning hand-woven agaseke basket featuring traditional Rwandan geometric patterns in natural sisal and dyed black grass. This large piece (30cm diameter) takes approximately 3 weeks to complete and is a true collector\'s item. Agaseke baskets are traditionally given as gifts of peace and friendship.',
      price: '89.00',
      category: 'Handicrafts',
      stock: 12,
      images: [UNSPLASH_BASKET, UNSPLASH_CRAFT1],
      featured: true,
      artisanId: artisans[0]!.id,
      tags: ['traditional', 'UNESCO', 'handwoven', 'gift'],
    },
    {
      name: 'Small Agaseke Trinket Basket',
      description: 'A beautiful miniature agaseke basket, perfect as a decorative piece or for small keepsakes. Handwoven with authentic patterns by the Amahoro Craft Studio collective. The tight weave makes it suitable for holding jewelry, keys, or as a gift holder.',
      price: '35.00',
      category: 'Handicrafts',
      stock: 28,
      images: [UNSPLASH_BASKET, UNSPLASH_CRAFT2],
      featured: false,
      artisanId: artisans[0]!.id,
      discountPercent: 10,
      tags: ['traditional', 'miniature', 'gift'],
    },
    {
      name: 'Mountain Gorilla Wood Sculpture',
      description: 'A hand-carved mountain gorilla sculpture in Umuyove hardwood, created by master sculptor Emmanuel Nkurunziza. Each piece is unique, hand-sanded to a silky finish, and treated with natural beeswax. This sculpture captures the strength and gentle nature of Rwanda\'s iconic mountain gorillas.',
      price: '155.00',
      category: 'Woodwork',
      stock: 7,
      images: [UNSPLASH_WOOD, UNSPLASH_GORILLA],
      featured: true,
      artisanId: artisans[1]!.id,
      tags: ['wildlife', 'conservation', 'sculpture', 'hardwood'],
    },
    {
      name: 'Traditional Imigongo Wall Art Panel',
      description: 'Imigongo is a uniquely Rwandan art form using cattle dung mixed with ash to create raised geometric patterns painted with natural pigments. This 40×40cm panel features classic spiral and geometric motifs. All pigments are natural — charcoal black, white clay, ochre and red earth.',
      price: '75.00',
      category: 'Paintings',
      stock: 15,
      images: [UNSPLASH_CRAFT1, UNSPLASH_CULTURE],
      featured: true,
      artisanId: artisans[0]!.id,
      tags: ['imigongo', 'wall art', 'traditional', 'geometric'],
    },
    {
      name: 'Rwandan Silver & Volcanic Stone Pendant',
      description: 'An elegant pendant crafted by the Uwimana Jewelry Collective featuring a smooth volcanic stone from the Virunga mountains set in recycled sterling silver. Each stone is unique in color and pattern — ranging from deep charcoal to burgundy. Comes with an 18" sterling silver chain.',
      price: '62.00',
      category: 'Jewelry',
      stock: 20,
      images: [UNSPLASH_JEWELRY, UNSPLASH_CRAFT2],
      featured: false,
      artisanId: artisans[2]!.id,
      tags: ['silver', 'volcanic stone', 'handcrafted', 'ethical'],
    },
    {
      name: 'Copper & Bead Gorilla Conservation Bracelet',
      description: 'A striking bracelet combining handworked copper wire with traditional glass beads in deep forest greens and earth tones. Made by the Uwimana Jewelry Collective. 15% of all proceeds go directly to the Mountain Gorilla Veterinary Project. Adjustable sizing.',
      price: '38.00',
      category: 'Jewelry',
      stock: 35,
      images: [UNSPLASH_JEWELRY, UNSPLASH_BASKET],
      featured: false,
      artisanId: artisans[2]!.id,
      discountPercent: 15,
      tags: ['conservation', 'copper', 'beads', 'charity'],
    },
    {
      name: 'Rwandan Single-Origin Coffee (500g)',
      description: 'Premium single-origin coffee from the Dukunde Kawa cooperative on the slopes of the Virunga volcanoes. These beans are grown at 1,800–2,000m elevation, giving them exceptional complexity — notes of citrus, dark chocolate, and floral honey. Washed process. Medium roast. Direct trade, Rainforest Alliance certified.',
      price: '22.00',
      category: 'Food & Spices',
      stock: 50,
      images: [UNSPLASH_COFFEE, UNSPLASH_HILLS],
      featured: true,
      artisanId: null,
      tags: ['coffee', 'specialty', 'direct trade', 'certified'],
    },
    {
      name: 'Traditional Udu Clay Pot',
      description: 'A beautifully hand-thrown traditional Rwandan udu clay pot by Gahigi Pottery House, made using ancient coiling techniques and fired in a traditional kiln. This medium-sized pot (25cm height) features subtle geometric surface decoration. Suitable for both decorative use and dry storage.',
      price: '48.00',
      category: 'Ceramics',
      stock: 18,
      images: [UNSPLASH_POTTERY, UNSPLASH_CRAFT1],
      featured: false,
      artisanId: artisans[3]!.id,
      tags: ['pottery', 'clay', 'traditional', 'handmade'],
    },
    {
      name: 'Hand-Dyed Kitenge Wrap Cloth',
      description: 'A vibrant 2-metre kitenge cloth hand-dyed in traditional Rwandan color palettes using natural plant-based dyes. Each cloth features a unique pattern — no two are exactly alike. Suitable as a wrap skirt, wall hanging, or table runner. Machine washable on gentle cycle.',
      price: '42.00',
      category: 'Textiles',
      stock: 24,
      images: [UNSPLASH_TEXTILE, UNSPLASH_CULTURE],
      featured: false,
      artisanId: artisans[0]!.id,
      tags: ['kitenge', 'natural dye', 'fabric', 'versatile'],
    },
    {
      name: 'Wildlife Carving Set — Big Five',
      description: 'A set of five hand-carved hardwood animal figures representing Rwanda\'s iconic wildlife: mountain gorilla, golden monkey, elephant, buffalo, and lion. Each figure is approximately 8cm tall, hand-sanded and beeswax-finished. Beautifully gift-boxed in a recycled cardboard presentation box.',
      price: '120.00',
      category: 'Woodwork',
      stock: 9,
      images: [UNSPLASH_WOOD, UNSPLASH_GORILLA],
      featured: true,
      artisanId: artisans[1]!.id,
      tags: ['wildlife', 'gift set', 'sculpture', 'Big Five'],
    },
    {
      name: 'Rwandan Umuneke Honey (350ml)',
      description: 'Raw, unfiltered forest honey collected by traditional Batwa honey hunters in the forests near Volcanoes National Park. The bees forage on indigenous flowers giving this honey a complex, floral taste unlike any commercial honey. Cold-extracted to preserve enzymes and antioxidants. Limited seasonal supply.',
      price: '18.00',
      category: 'Food & Spices',
      stock: 30,
      images: [UNSPLASH_FOREST, UNSPLASH_CULTURE],
      featured: false,
      artisanId: null,
      discountPercent: 5,
      tags: ['honey', 'raw', 'forest', 'Batwa', 'limited'],
    },
    {
      name: 'Woven Sisal Placemat Set (4 pieces)',
      description: 'A set of four hand-woven sisal placemats in natural and earth-toned dyes, made by the Amahoro Craft Studio women\'s collective. Each mat features a different traditional pattern. Heat-resistant and durable. Bringing functional beauty to your table while supporting Rwandan artisan communities.',
      price: '32.00',
      category: 'Handicrafts',
      stock: 22,
      images: [UNSPLASH_BASKET, UNSPLASH_TEXTILE],
      featured: false,
      artisanId: artisans[0]!.id,
      tags: ['placemats', 'sisal', 'handwoven', 'home decor'],
    },
  ]).returning();
  console.log(`🛍  Seeded ${products.length} products`);

  // Events
  const now = new Date();
  await db.insert(eventsTable).values([
    {
      title: 'Kwita Izina — Gorilla Naming Ceremony 2026',
      description: 'Join Rwanda\'s most beloved annual conservation celebration — the Kwita Izina gorilla naming ceremony. Watch as newly born mountain gorillas are given Kinyarwanda names in a ceremony attended by conservation heroes, government officials, and international guests. Followed by community celebrations, cultural performances, and conservation exhibits.',
      date: new Date(now.getFullYear(), 8, 12, 9, 0), // September 12
      endDate: new Date(now.getFullYear(), 8, 12, 18, 0),
      location: 'Kinigi, Musanze District, Northern Province',
      image: UNSPLASH_GORILLA,
      category: 'Conservation Event',
      capacity: 2000,
      price: null,
      isFree: true,
    },
    {
      title: 'Umuganura — Rwandan Harvest Festival',
      description: 'Celebrate Umuganura, Rwanda\'s national harvest festival, with traditional music, dance, food, and gratitude ceremonies. Experience the preparation of traditional harvest foods, participate in communal sharing rituals, and witness the beautiful Intore performances that honor Rwanda\'s agricultural abundance.',
      date: new Date(now.getFullYear(), 7, 7, 10, 0), // August 7
      endDate: new Date(now.getFullYear(), 7, 7, 21, 0),
      location: 'Gorilla Village Community Center, Kinigi',
      image: UNSPLASH_CULTURE,
      category: 'Cultural Festival',
      capacity: 500,
      price: '15.00',
      isFree: false,
    },
    {
      title: 'Artisan Market & Conservation Fair',
      description: 'A monthly open-air market showcasing the finest work of Rwandan artisans alongside conservation education exhibits. Shop directly from weavers, woodcarvers, jewelers, potters, and food producers. Proceeds support gorilla conservation through the Dian Fossey Gorilla Fund.',
      date: new Date(now.getFullYear(), now.getMonth() + 1, 15, 8, 0),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 15, 17, 0),
      location: 'Volcanoes National Park Visitor Center, Kinigi',
      image: UNSPLASH_MARKET,
      category: 'Market',
      capacity: 300,
      price: null,
      isFree: true,
    },
    {
      title: 'Rwanda Coffee Festival 2026',
      description: 'Three days celebrating Rwanda\'s world-class specialty coffee culture. Features cupping competitions, farm tours, barista workshops, coffee pairing dinners, and direct-trade networking between Rwandan cooperatives and international buyers. Open to coffee lovers and professionals alike.',
      date: new Date(now.getFullYear(), 9, 18, 9, 0), // October 18
      endDate: new Date(now.getFullYear(), 9, 20, 18, 0),
      location: 'Kigali Convention Centre, Kigali',
      image: UNSPLASH_COFFEE,
      category: 'Food & Drink',
      capacity: 800,
      price: '25.00',
      isFree: false,
    },
    {
      title: 'Intore Dance Gala Night',
      description: 'An electrifying evening of Rwanda\'s most celebrated traditional dance — the Intore warrior dance. Featuring Rwanda\'s top 5 cultural troupes competing and collaborating in a spectacular show combining ancient tradition with contemporary artistic innovation. Dinner included.',
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 18, 18, 30),
      endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 18, 23, 0),
      location: 'Kigali Arena, Kimihurura',
      image: UNSPLASH_DANCE,
      category: 'Performance',
      capacity: 1200,
      price: '45.00',
      isFree: false,
    },
    {
      title: 'Nyungwe Birdwatching Weekend',
      description: 'A guided two-day birdwatching expedition in Nyungwe Forest led by Rwanda\'s top ornithologists. Targeting Albertine Rift endemics, this expert-level trip includes dawn and dusk walks, canopy walkway sessions, and evening lectures on forest ecology. Limited to 12 participants.',
      date: new Date(now.getFullYear(), now.getMonth() + 2, 5, 6, 0),
      endDate: new Date(now.getFullYear(), now.getMonth() + 2, 6, 18, 0),
      location: 'Nyungwe Forest National Park, Uwinka',
      image: UNSPLASH_FOREST,
      category: 'Nature & Wildlife',
      capacity: 12,
      price: '180.00',
      isFree: false,
    },
  ]).returning();
  console.log(`📅 Seeded 6 events`);

  console.log('\n✅ Database seeded successfully!');
  console.log('📋 Test accounts (password: password123):');
  console.log('   super_admin@gorillaguardians.rw — Super Admin');
  console.log('   admin@gorillaguardians.rw — Admin');
  console.log('   staff@gorillaguardians.rw — Staff');
  console.log('   artisan@gorillaguardians.rw — Artisan');
  console.log('   customer@gorillaguardians.rw — Customer');
}

seed()
  .catch(err => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => pool.end());
