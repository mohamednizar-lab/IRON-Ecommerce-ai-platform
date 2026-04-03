import {
  Product,
  Category,
  Order,
  User,
  AIModel,
  Dataset,
  DatasetImage,
  DashboardStats,
  AITrainingMetrics } from
'../types';

export const categories: Category[] = [
{
  id: '1',
  name: 'Tote Bags',
  slug: 'tote-bags',
  icon: 'ShoppingBag',
  productCount: 24,
  description: 'Spacious and elegant tote bags'
},
{
  id: '2',
  name: 'Clutches',
  slug: 'clutches',
  icon: 'Wallet',
  productCount: 18,
  description: 'Evening clutches and pouches'
},
{
  id: '3',
  name: 'Shoulder Bags',
  slug: 'shoulder-bags',
  icon: 'Package',
  productCount: 32,
  description: 'Classic shoulder bags'
},
{
  id: '4',
  name: 'Backpacks',
  slug: 'backpacks',
  icon: 'Briefcase',
  productCount: 12,
  description: 'Luxury backpacks'
},
{
  id: '5',
  name: 'Crossbody',
  slug: 'crossbody',
  icon: 'Box',
  productCount: 28,
  description: 'Crossbody and messenger bags'
},
{
  id: '6',
  name: 'Evening Bags',
  slug: 'evening-bags',
  icon: 'Gem',
  productCount: 15,
  description: 'Elegant evening bags'
}];


export const products: Product[] = [
{
  id: '1',
  name: 'Birkin 30 Gold Togo',
  brand: 'HERMÈS',
  price: 24500,
  description:
  'The iconic Birkin bag in Gold Togo leather with palladium hardware. A timeless investment piece that epitomizes luxury craftsmanship.',
  images: [
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
  'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600'],

  categoryId: '1',
  category: 'Tote Bags',
  colors: [
  { name: 'Gold', hex: '#C4A35A' },
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Etoupe', hex: '#8B7355' }],

  inStock: true,
  stockCount: 2,
  aiMatchScore: 98,
  aiTags: ['Investment Piece', 'Iconic', 'Handcrafted'],
  aiDescription:
  "Our AI identifies this as a highly sought-after collector's item with exceptional resale value.",
  specifications: {
    Material: 'Togo Leather',
    Hardware: 'Palladium',
    Dimensions: '30 x 22 x 16 cm',
    'Made in': 'France'
  },
  createdAt: '2024-01-15'
},
{
  id: '2',
  name: 'Classic Double Flap Bag',
  brand: 'CHANEL',
  price: 10200,
  description:
  'The quintessential Chanel Classic Flap in black caviar leather with gold hardware. Features the iconic CC turn-lock closure.',
  images: [
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600',
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600'],

  categoryId: '3',
  category: 'Shoulder Bags',
  colors: [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Beige', hex: '#D4C4B0' }],

  inStock: true,
  stockCount: 5,
  aiMatchScore: 95,
  aiTags: ['Classic', 'Timeless', 'Quilted'],
  aiDescription:
  'AI analysis shows this style maintains consistent demand across all markets.',
  specifications: {
    Material: 'Caviar Leather',
    Hardware: 'Gold-tone',
    Dimensions: '25.5 x 16 x 7.5 cm',
    'Made in': 'France'
  },
  createdAt: '2024-01-20'
},
{
  id: '3',
  name: 'Lady Dior My ABCDior',
  brand: 'DIOR',
  price: 5600,
  description:
  'The Lady Dior bag with customizable charms. Crafted in supple lambskin with the iconic Cannage stitching.',
  images: [
  'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=600',
  'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600'],

  categoryId: '1',
  category: 'Tote Bags',
  colors: [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Rose', hex: '#E8B4B8' },
  { name: 'Grey', hex: '#808080' }],

  inStock: true,
  stockCount: 8,
  aiMatchScore: 92,
  aiTags: ['Customizable', 'Elegant', 'Structured'],
  aiDescription:
  'Trending among younger luxury consumers. High engagement on social platforms.',
  specifications: {
    Material: 'Lambskin',
    Hardware: 'Gold-tone',
    Dimensions: '24 x 20 x 11 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-02-01'
},
{
  id: '4',
  name: 'Puzzle Small Bag Tan',
  brand: 'LOEWE',
  price: 3250,
  description:
  'The architectural Puzzle bag in tan calfskin. Can be worn multiple ways and features the distinctive geometric panels.',
  images: [
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
  'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600'],

  categoryId: '5',
  category: 'Crossbody',
  colors: [
  { name: 'Tan', hex: '#D2691E' },
  { name: 'Black', hex: '#1a1a1a' }],

  inStock: true,
  stockCount: 6,
  aiMatchScore: 89,
  aiTags: ['Versatile', 'Modern', 'Architectural'],
  aiDescription:
  'AI predicts continued growth in popularity. Strong appeal to design-conscious buyers.',
  specifications: {
    Material: 'Classic Calfskin',
    Hardware: 'Gold-tone',
    Dimensions: '24 x 16.5 x 10.5 cm',
    'Made in': 'Spain'
  },
  createdAt: '2024-02-05'
},
{
  id: '5',
  name: 'Hourglass XS Croc-Effect',
  brand: 'BALENCIAGA',
  price: 2700,
  description:
  'The sculptural Hourglass bag in croc-embossed calfskin. Features the curved silhouette and magnetic closure.',
  images: [
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600',
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600'],

  categoryId: '3',
  category: 'Shoulder Bags',
  colors: [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'White', hex: '#FFFFFF' }],

  inStock: true,
  stockCount: 4,
  aiMatchScore: 86,
  aiTags: ['Statement', 'Sculptural', 'Contemporary'],
  aiDescription:
  'High visibility in fashion editorials. Appeals to trend-forward consumers.',
  specifications: {
    Material: 'Croc-embossed Calfskin',
    Hardware: 'Aged Gold',
    Dimensions: '19 x 12 x 5 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-02-10'
},
{
  id: '6',
  name: 'GG Marmont Small Shoulder',
  brand: 'GUCCI',
  price: 2550,
  description:
  'The GG Marmont bag in matelassé leather with the iconic Double G hardware. A modern classic.',
  images: [
  'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600',
  'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=600'],

  categoryId: '3',
  category: 'Shoulder Bags',
  colors: [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Dusty Pink', hex: '#D4A5A5' },
  { name: 'Red', hex: '#8B0000' }],

  inStock: true,
  stockCount: 12,
  aiMatchScore: 91,
  aiTags: ['Iconic Logo', 'Versatile', 'Popular'],
  aiDescription:
  'Consistently high demand. One of the most recognized luxury bags globally.',
  specifications: {
    Material: 'Matelassé Leather',
    Hardware: 'Antique Gold',
    Dimensions: '26 x 15 x 7 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-02-15'
},
{
  id: '7',
  name: 'Peekaboo ISeeU Small',
  brand: 'FENDI',
  price: 4900,
  description:
  'The Peekaboo bag with the signature twist-lock closure. Crafted in Cuoio Romano leather.',
  images: [
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
  'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600'],

  categoryId: '1',
  category: 'Tote Bags',
  colors: [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Brown', hex: '#8B4513' }],

  inStock: true,
  stockCount: 3,
  aiMatchScore: 88,
  aiTags: ['Sophisticated', 'Artisanal', 'Dual-compartment'],
  aiDescription:
  'Favored by professionals. AI notes strong correlation with career-focused buyers.',
  specifications: {
    Material: 'Cuoio Romano Leather',
    Hardware: 'Palladium',
    Dimensions: '27 x 23 x 11 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-02-20'
},
{
  id: '8',
  name: 'Antigona Small Grained Leather',
  brand: 'GIVENCHY',
  price: 2250,
  description:
  'The structured Antigona bag in grained goatskin. Features the signature triangular patch.',
  images: [
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600',
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600'],

  categoryId: '1',
  category: 'Tote Bags',
  colors: [
  { name: 'Taupe', hex: '#8B7355' },
  { name: 'Black', hex: '#1a1a1a' }],

  inStock: true,
  stockCount: 7,
  aiMatchScore: 84,
  aiTags: ['Structured', 'Professional', 'Understated'],
  aiDescription:
  'Popular among minimalist luxury enthusiasts. Strong retention value.',
  specifications: {
    Material: 'Grained Goatskin',
    Hardware: 'Silver-tone',
    Dimensions: '28 x 24 x 16 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-02-25'
},
{
  id: '9',
  name: 'Cassette Padded Bag',
  brand: 'BOTTEGA VENETA',
  price: 3200,
  description:
  'The Cassette bag featuring the signature Intrecciato weave in padded leather.',
  images: [
  'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600',
  'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=600'],

  categoryId: '5',
  category: 'Crossbody',
  colors: [
  { name: 'Thunder', hex: '#4A4A4A' },
  { name: 'Grass', hex: '#228B22' },
  { name: 'Porridge', hex: '#E8DCC4' }],

  inStock: true,
  stockCount: 5,
  aiMatchScore: 93,
  aiTags: ['Artisanal', 'Soft', 'Trending'],
  aiDescription:
  'AI identifies this as a top performer in the quiet luxury segment.',
  specifications: {
    Material: 'Nappa Leather',
    Hardware: 'Gold-tone',
    Dimensions: '23 x 15 x 5.5 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-03-01'
},
{
  id: '10',
  name: 'Sac de Jour Nano',
  brand: 'SAINT LAURENT',
  price: 2150,
  description:
  'The Sac de Jour in smooth leather. A structured, accordion-sided tote with Y-shaped detail.',
  images: [
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
  'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600'],

  categoryId: '1',
  category: 'Tote Bags',
  colors: [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Cream', hex: '#FFFDD0' }],

  inStock: true,
  stockCount: 9,
  aiMatchScore: 87,
  aiTags: ['Structured', 'Elegant', 'Versatile'],
  aiDescription:
  'Consistent performer across demographics. Excellent day-to-night versatility.',
  specifications: {
    Material: 'Smooth Leather',
    Hardware: 'Silver-tone',
    Dimensions: '22 x 17 x 11 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-03-05'
},
{
  id: '11',
  name: 'Triomphe Shoulder Bag',
  brand: 'CELINE',
  price: 3950,
  description:
  'The Triomphe bag in shiny calfskin with the iconic clasp. Minimalist Parisian elegance.',
  images: [
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600',
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600'],

  categoryId: '3',
  category: 'Shoulder Bags',
  colors: [
  { name: 'Tan', hex: '#D2691E' },
  { name: 'Black', hex: '#1a1a1a' }],

  inStock: true,
  stockCount: 4,
  aiMatchScore: 90,
  aiTags: ['Minimalist', 'Parisian', 'Timeless'],
  aiDescription:
  'Strong appeal in the quiet luxury movement. High customer satisfaction scores.',
  specifications: {
    Material: 'Shiny Calfskin',
    Hardware: 'Brass',
    Dimensions: '22 x 16 x 7 cm',
    'Made in': 'Italy'
  },
  createdAt: '2024-03-10'
},
{
  id: '12',
  name: 'Capucines MM',
  brand: 'LOUIS VUITTON',
  price: 6900,
  description:
  'The Capucines bag in Taurillon leather. Named after the street where Louis Vuitton opened his first store.',
  images: [
  'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600',
  'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=600'],

  categoryId: '1',
  category: 'Tote Bags',
  colors: [
  { name: 'Noir', hex: '#1a1a1a' },
  { name: 'Galet', hex: '#B8A99A' },
  { name: 'Rose', hex: '#E8B4B8' }],

  inStock: true,
  stockCount: 3,
  aiMatchScore: 94,
  aiTags: ['Heritage', 'Sophisticated', 'Investment'],
  aiDescription:
  'AI predicts strong value retention. Popular among collectors and connoisseurs.',
  specifications: {
    Material: 'Taurillon Leather',
    Hardware: 'Gold-tone',
    Dimensions: '31.5 x 20 x 11 cm',
    'Made in': 'France'
  },
  createdAt: '2024-03-15'
}];


export const orders: Order[] = [
{
  id: 'ORD-001',
  userId: '1',
  items: [
  {
    productId: '2',
    productName: 'Classic Double Flap Bag',
    productImage:
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600',
    brand: 'CHANEL',
    price: 10200,
    quantity: 1,
    color: 'Black'
  }],

  status: 'delivered',
  totalAmount: 10200,
  shippingAddress: {
    fullName: 'Sarah Johnson',
    street: '123 Luxury Lane',
    city: 'Beverly Hills',
    state: 'CA',
    zipCode: '90210',
    country: 'United States',
    phone: '+1 (310) 555-0123'
  },
  paymentMethod: 'Credit Card',
  createdAt: '2024-01-15T10:30:00Z',
  updatedAt: '2024-01-22T14:00:00Z',
  trackingNumber: 'TRK123456789',
  estimatedDelivery: '2024-01-22',
  timeline: [
  {
    status: 'Order Placed',
    description: 'Your order has been confirmed',
    timestamp: '2024-01-15T10:30:00Z',
    completed: true
  },
  {
    status: 'AI Verification',
    description: 'Authenticity verified by AI',
    timestamp: '2024-01-15T12:00:00Z',
    completed: true,
    aiVerified: true
  },
  {
    status: 'Processing',
    description: 'Order is being prepared',
    timestamp: '2024-01-16T09:00:00Z',
    completed: true
  },
  {
    status: 'Shipped',
    description: 'Package dispatched via DHL Express',
    timestamp: '2024-01-18T11:00:00Z',
    completed: true
  },
  {
    status: 'Delivered',
    description: 'Package delivered successfully',
    timestamp: '2024-01-22T14:00:00Z',
    completed: true
  }]

},
{
  id: 'ORD-002',
  userId: '1',
  items: [
  {
    productId: '6',
    productName: 'GG Marmont Small Shoulder',
    productImage:
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600',
    brand: 'GUCCI',
    price: 2550,
    quantity: 1,
    color: 'Dusty Pink'
  }],

  status: 'shipped',
  totalAmount: 2550,
  shippingAddress: {
    fullName: 'Sarah Johnson',
    street: '123 Luxury Lane',
    city: 'Beverly Hills',
    state: 'CA',
    zipCode: '90210',
    country: 'United States',
    phone: '+1 (310) 555-0123'
  },
  paymentMethod: 'Credit Card',
  createdAt: '2024-02-01T15:45:00Z',
  updatedAt: '2024-02-03T10:00:00Z',
  trackingNumber: 'TRK987654321',
  estimatedDelivery: '2024-02-06',
  timeline: [
  {
    status: 'Order Placed',
    description: 'Your order has been confirmed',
    timestamp: '2024-02-01T15:45:00Z',
    completed: true
  },
  {
    status: 'AI Verification',
    description: 'Authenticity verified by AI',
    timestamp: '2024-02-01T17:00:00Z',
    completed: true,
    aiVerified: true
  },
  {
    status: 'Processing',
    description: 'Order is being prepared',
    timestamp: '2024-02-02T09:00:00Z',
    completed: true
  },
  {
    status: 'Shipped',
    description: 'Package dispatched via FedEx',
    timestamp: '2024-02-03T10:00:00Z',
    completed: true
  },
  {
    status: 'Delivered',
    description: 'Awaiting delivery',
    timestamp: '',
    completed: false
  }]

},
{
  id: 'ORD-003',
  userId: '2',
  items: [
  {
    productId: '1',
    productName: 'Birkin 30 Gold Togo',
    productImage:
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
    brand: 'HERMÈS',
    price: 24500,
    quantity: 1,
    color: 'Gold'
  }],

  status: 'processing',
  totalAmount: 24500,
  shippingAddress: {
    fullName: 'Emily Chen',
    street: '456 Park Avenue',
    city: 'New York',
    state: 'NY',
    zipCode: '10022',
    country: 'United States',
    phone: '+1 (212) 555-0456'
  },
  paymentMethod: 'Wire Transfer',
  createdAt: '2024-02-05T09:00:00Z',
  updatedAt: '2024-02-05T11:00:00Z',
  timeline: [
  {
    status: 'Order Placed',
    description: 'Your order has been confirmed',
    timestamp: '2024-02-05T09:00:00Z',
    completed: true
  },
  {
    status: 'AI Verification',
    description: 'Authenticity verification in progress',
    timestamp: '2024-02-05T11:00:00Z',
    completed: true,
    aiVerified: true
  },
  {
    status: 'Processing',
    description: 'Order is being prepared',
    timestamp: '',
    completed: false
  },
  {
    status: 'Shipped',
    description: 'Awaiting shipment',
    timestamp: '',
    completed: false
  },
  {
    status: 'Delivered',
    description: 'Awaiting delivery',
    timestamp: '',
    completed: false
  }]

},
{
  id: 'ORD-004',
  userId: '3',
  items: [
  {
    productId: '4',
    productName: 'Puzzle Small Bag Tan',
    productImage:
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
    brand: 'LOEWE',
    price: 3250,
    quantity: 1,
    color: 'Tan'
  },
  {
    productId: '9',
    productName: 'Cassette Padded Bag',
    productImage:
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600',
    brand: 'BOTTEGA VENETA',
    price: 3200,
    quantity: 1,
    color: 'Thunder'
  }],

  status: 'confirmed',
  totalAmount: 6450,
  shippingAddress: {
    fullName: 'Michael Roberts',
    street: '789 Rodeo Drive',
    city: 'Los Angeles',
    state: 'CA',
    zipCode: '90210',
    country: 'United States',
    phone: '+1 (323) 555-0789'
  },
  paymentMethod: 'Credit Card',
  createdAt: '2024-02-08T14:30:00Z',
  updatedAt: '2024-02-08T15:00:00Z',
  timeline: [
  {
    status: 'Order Placed',
    description: 'Your order has been confirmed',
    timestamp: '2024-02-08T14:30:00Z',
    completed: true
  },
  {
    status: 'AI Verification',
    description: 'Awaiting verification',
    timestamp: '',
    completed: false
  },
  {
    status: 'Processing',
    description: 'Awaiting processing',
    timestamp: '',
    completed: false
  },
  {
    status: 'Shipped',
    description: 'Awaiting shipment',
    timestamp: '',
    completed: false
  },
  {
    status: 'Delivered',
    description: 'Awaiting delivery',
    timestamp: '',
    completed: false
  }]

},
{
  id: 'ORD-005',
  userId: '1',
  items: [
  {
    productId: '12',
    productName: 'Capucines MM',
    productImage:
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600',
    brand: 'LOUIS VUITTON',
    price: 6900,
    quantity: 1,
    color: 'Noir'
  }],

  status: 'pending',
  totalAmount: 6900,
  shippingAddress: {
    fullName: 'Sarah Johnson',
    street: '123 Luxury Lane',
    city: 'Beverly Hills',
    state: 'CA',
    zipCode: '90210',
    country: 'United States',
    phone: '+1 (310) 555-0123'
  },
  paymentMethod: 'Credit Card',
  createdAt: '2024-02-09T08:00:00Z',
  updatedAt: '2024-02-09T08:00:00Z',
  timeline: [
  {
    status: 'Order Placed',
    description: 'Order pending confirmation',
    timestamp: '2024-02-09T08:00:00Z',
    completed: false
  },
  {
    status: 'AI Verification',
    description: 'Awaiting verification',
    timestamp: '',
    completed: false
  },
  {
    status: 'Processing',
    description: 'Awaiting processing',
    timestamp: '',
    completed: false
  },
  {
    status: 'Shipped',
    description: 'Awaiting shipment',
    timestamp: '',
    completed: false
  },
  {
    status: 'Delivered',
    description: 'Awaiting delivery',
    timestamp: '',
    completed: false
  }]

}];


export const users: User[] = [
{
  id: '1',
  email: 'sarah@example.com',
  name: 'Sarah Johnson',
  avatar:
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
  role: 'user',
  createdAt: '2024-01-01'
},
{
  id: '2',
  email: 'emily@example.com',
  name: 'Emily Chen',
  avatar:
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
  role: 'user',
  createdAt: '2024-01-05'
},
{
  id: '3',
  email: 'michael@example.com',
  name: 'Michael Roberts',
  avatar:
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
  role: 'user',
  createdAt: '2024-01-10'
},
{
  id: 'admin',
  email: 'admin@irona.com',
  name: 'Admin User',
  avatar:
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
  role: 'admin',
  createdAt: '2023-12-01'
}];


export const aiModels: AIModel[] = [
{
  id: 'model-1',
  name: 'IRONA Visual Search v3.2',
  version: '3.2.1',
  status: 'deployed',
  accuracy: 94.7,
  trainingDate: '2024-01-20',
  datasetSize: 125000,
  epochs: 100,
  metrics: generateTrainingMetrics(100)
},
{
  id: 'model-2',
  name: 'IRONA Product Classifier v2.1',
  version: '2.1.0',
  status: 'ready',
  accuracy: 92.3,
  trainingDate: '2024-01-15',
  datasetSize: 85000,
  epochs: 80,
  metrics: generateTrainingMetrics(80)
},
{
  id: 'model-3',
  name: 'IRONA Authenticity Detector v1.5',
  version: '1.5.2',
  status: 'training',
  accuracy: 89.1,
  trainingDate: '2024-02-01',
  datasetSize: 50000,
  epochs: 45,
  metrics: generateTrainingMetrics(45)
}];


function generateTrainingMetrics(epochs: number): AITrainingMetrics[] {
  const metrics: AITrainingMetrics[] = [];
  for (let i = 1; i <= epochs; i++) {
    const progress = i / epochs;
    metrics.push({
      epoch: i,
      loss: 2.5 * Math.exp(-3 * progress) + 0.1 + Math.random() * 0.05,
      accuracy: 50 + 45 * (1 - Math.exp(-4 * progress)) + Math.random() * 2,
      valLoss: 2.5 * Math.exp(-2.8 * progress) + 0.15 + Math.random() * 0.08,
      valAccuracy:
      48 + 44 * (1 - Math.exp(-3.5 * progress)) + Math.random() * 3,
      timestamp: new Date(Date.now() - (epochs - i) * 3600000).toISOString()
    });
  }
  return metrics;
}

export const datasets: Dataset[] = [
{
  id: 'ds-1',
  name: 'Luxury Handbags Primary',
  imageCount: 125000,
  labeledCount: 125000,
  categories: [
  'Tote Bags',
  'Clutches',
  'Shoulder Bags',
  'Backpacks',
  'Crossbody',
  'Evening Bags'],

  createdAt: '2024-01-01',
  updatedAt: '2024-02-01',
  status: 'ready',
  size: '45.2 GB'
},
{
  id: 'ds-2',
  name: 'Brand Authentication Set',
  imageCount: 50000,
  labeledCount: 48500,
  categories: ['Authentic', 'Counterfeit', 'Uncertain'],
  createdAt: '2024-01-15',
  updatedAt: '2024-02-05',
  status: 'ready',
  size: '18.7 GB'
},
{
  id: 'ds-3',
  name: 'New Arrivals Q1 2024',
  imageCount: 15000,
  labeledCount: 8500,
  categories: ['Tote Bags', 'Shoulder Bags', 'Crossbody'],
  createdAt: '2024-02-01',
  updatedAt: '2024-02-08',
  status: 'processing',
  size: '5.8 GB'
}];


export const datasetImages: DatasetImage[] = [
{
  id: 'img-1',
  url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400',
  labels: ['Tote Bag', 'Hermès', 'Birkin'],
  boundingBoxes: [
  {
    x: 50,
    y: 30,
    width: 300,
    height: 340,
    label: 'Handbag',
    confidence: 0.98
  }],

  isLabeled: true,
  confidence: 0.98
},
{
  id: 'img-2',
  url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
  labels: ['Shoulder Bag', 'Chanel', 'Classic Flap'],
  boundingBoxes: [
  {
    x: 40,
    y: 20,
    width: 320,
    height: 360,
    label: 'Handbag',
    confidence: 0.96
  }],

  isLabeled: true,
  confidence: 0.96
},
{
  id: 'img-3',
  url: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400',
  labels: ['Crossbody', 'Gucci'],
  boundingBoxes: [
  {
    x: 60,
    y: 40,
    width: 280,
    height: 320,
    label: 'Handbag',
    confidence: 0.94
  }],

  isLabeled: true,
  confidence: 0.94
},
{
  id: 'img-4',
  url: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=400',
  labels: [],
  boundingBoxes: [],
  isLabeled: false
},
{
  id: 'img-5',
  url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400',
  labels: [],
  boundingBoxes: [],
  isLabeled: false
}];


export const dashboardStats: DashboardStats = {
  totalSales: 2847500,
  totalOrders: 1247,
  totalUsers: 8934,
  totalProducts: 156,
  revenueGrowth: 24.8,
  orderGrowth: 18.3,
  aiAccuracy: 94.7,
  systemHealth: 99.2
};

export const aiCurations = [
{
  id: 'investment',
  name: 'Investment Pieces',
  icon: 'TrendingUp',
  description: 'AI-selected items with strong value retention'
},
{
  id: 'pre-loved',
  name: 'Pre-Loved Deals',
  icon: 'Heart',
  description: 'Authenticated pre-owned luxury'
},
{
  id: 'vintage',
  name: 'Vintage Archive',
  icon: 'Clock',
  description: 'Rare vintage finds'
}];