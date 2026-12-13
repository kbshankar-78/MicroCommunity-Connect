export const DEMO_ACCOUNT = {
  id: 'user-demo-01',
  email: 'demo.mcconnect@gmail.com',
  userId: '@mapla_chennai',
  username: 'MCConnect Demo',
  password: 'demo@1234',
  city: 'Chennai, Tamil Nadu',
  lat: 13.0368,
  lng: 80.2676
};

export const INDIAN_CITIES = [
  { name: 'Chennai (Mylapore), Tamil Nadu', state: 'Tamil Nadu', lat: 13.0368, lng: 80.2676 },
  { name: 'Madurai, Tamil Nadu', state: 'Tamil Nadu', lat: 9.9252, lng: 78.1198 },
  { name: 'Thanjavur, Tamil Nadu', state: 'Tamil Nadu', lat: 10.7870, lng: 79.1378 },
  { name: 'Coimbatore, Tamil Nadu', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
  { name: 'Bengaluru, Karnataka', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Fort Kochi, Kerala', state: 'Kerala', lat: 9.9658, lng: 76.2421 },
  { name: 'Mumbai (Bandra), Maharashtra', state: 'Maharashtra', lat: 19.0596, lng: 72.8295 },
  { name: 'Pune, Maharashtra', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Jaipur (Bagru), Rajasthan', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { name: 'Varanasi, Uttar Pradesh', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
  { name: 'Kolkata (Kumartuli), West Bengal', state: 'West Bengal', lat: 22.6003, lng: 88.3670 },
  { name: 'Shillong, Meghalaya', state: 'Meghalaya', lat: 25.5788, lng: 91.8933 },
  { name: 'New Delhi, Delhi', state: 'Delhi', lat: 28.5245, lng: 77.1855 }
];

export const CATEGORIES = [
  'All Communities',
  'Regional Folk & Music',
  'Traditional Craft & Geometry',
  'Urban Sketching & Art',
  'Niche Hobbies & Ecology',
  'Oral Poetry & Heritage'
];

export const INTEREST_CATEGORIES = [
  'Regional Folk & Music',
  'Traditional Dance',
  'Classical Dance',
  'Theatre & Puppetry',
  'Traditional Craft & Geometry',
  'Textiles, Weaving & Embroidery',
  'Pottery & Ceramics',
  'Woodwork & Stone Carving',
  'Metalwork & Jewellery',
  'Painting & Illustration',
  'Photography & Film',
  'Oral Poetry & Heritage',
  'Languages & Storytelling',
  'Food & Culinary Heritage',
  'Niche Hobbies & Ecology',
  'Gardening & Native Plants',
  'Wildlife & Birdwatching',
  'Architecture & Heritage',
  'Folk Games & Sports',
  'Community Learning & Workshops'
];

export const CAPTION_LANGUAGES = [
  { code: 'hi', label: 'Hindi' },
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'bn', label: 'Bengali' },
  { code: 'mr', label: 'Marathi' },
  { code: 'kn', label: 'Kannada' }
];

export const INITIAL_COMMUNITIES = [
  {
    id: 'comm-villupattu-madurai',
    ownerId: 'artisan-01',
    name: 'Vaigai Villupattu & Folk Ballad Guild',
    handle: '@vaigai_villupattu',
    category: 'Regional Folk & Music',
    description:
      'Preserving authentic 40-minute bow-harp (Villu) folk ballads, temple tank histories, and rural storytelling in pure Madurai Tamil without commercial shortcuts.',
    members: '14 Folk Vocalists & Bow-Harp Percussionists',
    contact: 'selvam.villu@mcconnect.in • +91 98421 44120',
    locationText: 'Teppakulam Mandapam, Madurai, Tamil Nadu',
    state: 'Tamil Nadu',
    lat: 9.9252,
    lng: 78.1198,
    interestedCount: 418,
    bannerGradient: 'from-forest via-forest-dark to-terracotta'
  },
  {
    id: 'comm-thanjai-villu',
    ownerId: 'artisan-02',
    name: 'Thanjai Kudam & Rural Villisai Ensemble',
    handle: '@thanjai_villisai',
    category: 'Regional Folk & Music',
    description:
      'Delta region farmers and evening folk performers keeping harvest riddles and Udukkai-Villupattu dialogues alive for the next generation.',
    members: '9 Traditional Performers',
    contact: 'thanjai.folk@mcconnect.in • +91 94431 78210',
    locationText: 'Big Temple South Courtyard, Thanjavur, Tamil Nadu',
    state: 'Tamil Nadu',
    lat: 10.7870,
    lng: 79.1378,
    interestedCount: 295,
    bannerGradient: 'from-terracotta via-forest to-forest-dark'
  },
  {
    id: 'comm-mylapore-kolam',
    ownerId: 'artisan-03',
    name: 'Mylapore Pulli Kolam & Sacred Geometry',
    handle: '@mylapore_kolam',
    category: 'Traditional Craft & Geometry',
    description:
      'Dawn threshold artists documenting rare 19-dot Eulerian Sikku Kolams drawn with unpolished stone-ground rice flour and red kaavi clay.',
    members: '28 Threshold Artists & Geometry Enthusiasts',
    contact: 'meenakshi.kolam@mcconnect.in • +91 98409 33219',
    locationText: 'East Mada Street, Mylapore, Chennai, Tamil Nadu',
    state: 'Tamil Nadu',
    lat: 13.0368,
    lng: 80.2676,
    interestedCount: 532,
    bannerGradient: 'from-forest to-sage'
  },
  {
    id: 'comm-kochi-sketchers',
    ownerId: 'artisan-04',
    name: 'Fort Kochi Monsoon Urban Sketchers',
    handle: '@kochi_rain_ink',
    category: 'Urban Sketching & Art',
    description:
      'Sunday morning bamboo-pen and rainwater watercolor sessions documenting laterite spice warehouses, Chinese fishing nets, and banyan alleys.',
    members: '31 Architectural Illustrators',
    contact: 'nandini.sketch@mcconnect.in • +91 98950 11294',
    locationText: 'Vasco da Gama Square, Fort Kochi, Kerala',
    state: 'Kerala',
    lat: 9.9658,
    lng: 76.2421,
    interestedCount: 374,
    bannerGradient: 'from-forest-dark via-forest to-sage'
  },
  {
    id: 'comm-jaipur-bagru',
    ownerId: 'artisan-05',
    name: 'Bagru Natural Indigo & Dabu Print Guild',
    handle: '@bagru_indigo',
    category: 'Traditional Craft & Geometry',
    description:
      'Master chippa block-printers sharing fermented pomegranate-rind mordants, river-mud Dabu resist, and hand-carved teakwood botanical blocks.',
    members: '22 Natural Dyers & Wood Carvers',
    contact: 'rafiq.bagru@mcconnect.in • +91 98290 66510',
    locationText: 'Chhipa Mohalla Vat Yard, Bagru, Jaipur, Rajasthan',
    state: 'Rajasthan',
    lat: 26.9124,
    lng: 75.7873,
    interestedCount: 461,
    bannerGradient: 'from-forest via-terracotta to-forest-dark'
  },
  {
    id: 'comm-nilgiri-bonsai',
    ownerId: 'artisan-06',
    name: 'Nilgiri Moss, Bonsai & Shola Archivists',
    handle: '@shola_botanists',
    category: 'Niche Hobbies & Ecology',
    description:
      'Amateur botanists tracking 10-year native Ficus root-over-rock timelines, Western Ghats moss terrariums, and pressed-leaf herbariums.',
    members: '19 Growers & Naturalists',
    contact: 'aravindh.shola@mcconnect.in • +91 94862 50911',
    locationText: 'Gass Forest Courtyard, Coimbatore, Tamil Nadu',
    state: 'Tamil Nadu',
    lat: 11.0168,
    lng: 76.9558,
    interestedCount: 248,
    bannerGradient: 'from-sage via-forest to-forest-dark'
  },
  {
    id: 'comm-varanasi-poetry',
    ownerId: 'artisan-07',
    name: 'Assi Ghat Dawn Kabir & Nocturne Circle',
    handle: '@assi_dawn_verse',
    category: 'Oral Poetry & Heritage',
    description:
      'Lantern-lit dawn poetry readings on stone river steps—unhurried Nirguna couplets and Bhojpuri acoustic verse recorded in single takes.',
    members: '18 Spoken-Word Poets & Sarangi Players',
    contact: 'shubham.ghat@mcconnect.in • +91 94152 88301',
    locationText: 'Assi Ghat Stone Steps, Varanasi, Uttar Pradesh',
    state: 'Uttar Pradesh',
    lat: 25.3176,
    lng: 82.9739,
    interestedCount: 389,
    bannerGradient: 'from-terracotta via-forest-dark to-forest'
  },
  {
    id: 'comm-shillong-vinyl',
    ownerId: 'artisan-08',
    name: 'Khasi Hills Analog Tape & Duitara Society',
    handle: '@khasi_analog_tape',
    category: 'Regional Folk & Music',
    description:
      'Restoring 1970s Northeast reel-to-reel acoustic folk recordings and hosting intimate pine-cottage Duitara four-string lute listening rooms.',
    members: '16 Sound Archivists & Luthiers',
    contact: 'bantei.tape@mcconnect.in • +91 98630 41209',
    locationText: 'Laitumkhrah Pine Studio, Shillong, Meghalaya',
    state: 'Meghalaya',
    lat: 25.5788,
    lng: 91.8933,
    interestedCount: 312,
    bannerGradient: 'from-forest to-terracotta'
  }
];

export const INITIAL_VIDEOS = [
  {
    id: 'vid-01',
    communityId: 'comm-villupattu-madurai',
    title: 'Vaigai Monsoon Ballad — Full Uncut 18-Min Villupattu Performance',
    description:
      'Recorded live at Teppakulam steps with brass bells (Salangai), clay pot (Kudam), and bow-harp. Notice how the tempo builds naturally over 18 minutes.',
    orientation: 'landscape',
    duration: '18:24',
    views: 1840,
    rating: 4.9,
    ratingCount: 64,
    uploadedAt: '2 days ago',
    tags: ['Villupattu', 'Madurai Folk', 'Uncut Oral Lore'],
    visualMotif: 'villupattu',
    notes: [220, 261.63, 293.66, 329.63, 392.0, 440.0],
    comments: [
      {
        id: 'c-101',
        user: 'Karthik Subramanian',
        text: 'Goosebumps when the Kudam percussion enters at 04:15! Marked Interested immediately.',
        time: '1 day ago',
        reply: 'Nandri Karthik! Next Saturday we are performing the Alagar Malai ballad live.'
      },
      {
        id: 'c-102',
        user: 'Ananya R',
        text: 'Mainstream reels always cut this into 15 seconds. Thank you for uploading the complete story.',
        time: '14 hours ago',
        reply: null
      }
    ]
  },
  {
    id: 'vid-02',
    communityId: 'comm-mylapore-kolam',
    title: '60-Second Dawn Timelapse: 19-Dot Interlaced Sikku Kolam in 1 Stroke',
    description:
      'Portrait vertical capture from East Mada Street at 5:45 AM. Watch a single continuous rice-flour loop weave around 225 dots.',
    orientation: 'portrait',
    duration: '00:58',
    views: 3120,
    rating: 4.8,
    ratingCount: 92,
    uploadedAt: '3 days ago',
    tags: ['Pulli Kolam', 'Sacred Geometry', 'Portrait Craft'],
    visualMotif: 'kolam',
    notes: [329.63, 392.0, 440.0, 523.25],
    comments: [
      {
        id: 'c-103',
        user: 'Divya Narayanan',
        text: 'The symmetry without lifting the hand is pure mathematics!',
        time: '2 days ago',
        reply: 'Come join us this Sunday at 6 AM near the temple tank!'
      }
    ]
  },
  {
    id: 'vid-03',
    communityId: 'comm-thanjai-villu',
    title: 'Village Harvest Riddle Duel — Thanjai Villisai Night Session',
    description:
      'Two senior folk poets trade improvised agricultural riddles accompanied by Udukkai and wooden clappers.',
    orientation: 'landscape',
    duration: '12:10',
    views: 1290,
    rating: 4.6,
    ratingCount: 41,
    uploadedAt: '4 days ago',
    tags: ['Villupattu', 'Thanjavur', 'Folk Duel'],
    visualMotif: 'villupattu',
    notes: [246.94, 293.66, 369.99, 440.0],
    comments: [
      {
        id: 'c-104',
        user: 'Senthil Nathan',
        text: 'Love comparing Madurai and Thanjavur Villupattu styles side by side here!',
        time: '3 days ago',
        reply: null
      }
    ]
  },
  {
    id: 'vid-04',
    communityId: 'comm-jaipur-bagru',
    title: 'Dipping Cotton Into a 40-Year-Old Natural Indigo Fermentation Vat',
    description:
      'Vertical close-up showing the magical oxidation shift from lime-green to midnight indigo in morning sunlight.',
    orientation: 'portrait',
    duration: '01:15',
    views: 2450,
    rating: 4.9,
    ratingCount: 78,
    uploadedAt: '5 days ago',
    tags: ['Natural Indigo', 'Bagru Print', 'Slow Craft'],
    visualMotif: 'indigo',
    notes: [261.63, 329.63, 392.0, 493.88],
    comments: []
  },
  {
    id: 'vid-05',
    communityId: 'comm-kochi-sketchers',
    title: 'Painting Fort Kochi Chinese Fishing Nets With Collected Rainwater',
    description:
      'Full 14-minute watercolor and bamboo reed-pen demonstration on 300gsm handmade cotton rag.',
    orientation: 'landscape',
    duration: '14:05',
    views: 1560,
    rating: 4.5,
    ratingCount: 37,
    uploadedAt: '6 days ago',
    tags: ['Urban Sketching', 'Kochi', 'Watercolor'],
    visualMotif: 'sketch',
    notes: [293.66, 349.23, 440.0, 523.25],
    comments: []
  },
  {
    id: 'vid-06',
    communityId: 'comm-varanasi-poetry',
    title: '5:15 AM Kabir Couplet on Assi Ghat Steps — Single Take Portrait',
    description:
      'Zero background music—just the morning Ganga breeze, temple bells in the distance, and Bhojpuri verse.',
    orientation: 'portrait',
    duration: '01:42',
    views: 1980,
    rating: 4.7,
    ratingCount: 53,
    uploadedAt: '1 week ago',
    tags: ['Kabir Poetry', 'Varanasi', 'Acoustic'],
    visualMotif: 'poetry',
    notes: [220.0, 277.18, 329.63, 440.0],
    comments: []
  },
  {
    id: 'vid-07',
    communityId: 'comm-nilgiri-bonsai',
    title: 'Wiring a 9-Year-Old Native Banyan Root-Over-Rock (Step-by-Step)',
    description:
      'Detailed pruning and copper-wiring walkthrough from our Coimbatore botanical courtyard.',
    orientation: 'landscape',
    duration: '16:40',
    views: 940,
    rating: 4.2,
    ratingCount: 24,
    uploadedAt: '1 week ago',
    tags: ['Bonsai', 'Nilgiri Ecology', 'Botany'],
    visualMotif: 'botany',
    notes: [261.63, 293.66, 392.0],
    comments: []
  },
  {
    id: 'vid-08',
    communityId: 'comm-shillong-vinyl',
    title: 'Restoring a 1978 Khasi Duitara Reel-to-Reel Master Tape',
    description:
      'Inside our Laitumkhrah pine studio calibrating tape heads and listening to 48-year-old folk strings.',
    orientation: 'landscape',
    duration: '11:30',
    views: 1120,
    rating: 4.8,
    ratingCount: 39,
    uploadedAt: '2 weeks ago',
    tags: ['Analog Vinyl', 'Shillong', 'Duitara'],
    visualMotif: 'vinyl',
    notes: [246.94, 329.63, 392.0, 493.88],
    comments: []
  }
];
