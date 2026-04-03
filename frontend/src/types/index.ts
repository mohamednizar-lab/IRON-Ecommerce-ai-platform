export type {
  Product,
  ProductColor,
  CreateProductDto,
  UpdateProductDto,
  PagedProductsResponse,
} from './product';

export type { Category, CreateCategoryDto, UpdateCategoryDto } from './category';
export type {
  AiChatRequest,
  AiChatResponse,
  AiChatSuggestion,
  AiRecommendationItem,
  AiRecommendationsRequest,
  AiRecommendationsResponse,
  AiResponseBase,
  AiVisualSearchMatch,
  AiVisualSearchResponse,
} from './ai';

export interface User {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface CartItem {
  cartItemId: string;
  product: import('./product').Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  shippingAddress: Address;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  timeline: OrderTimelineEvent[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  brand: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
}

export type OrderStatus =
  | 'pending'
  | 'payment_pending'
  | 'payment_confirmed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'rejected'
  | 'refunded';

export interface OrderTimelineEvent {
  status: string;
  description: string;
  timestamp: string;
  completed: boolean;
  aiVerified?: boolean;
}

export interface Address {
  fullName: string;
  email?: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface AISearchResult {
  product: import('./product').Product;
  confidence: number;
  matchReasons: string[];
  similarProducts: import('./product').Product[];
}

export interface AITrainingMetrics {
  epoch: number;
  loss: number;
  accuracy: number;
  valLoss: number;
  valAccuracy: number;
  timestamp: string;
}

export interface AIModel {
  id: string;
  name: string;
  version: string;
  status: 'training' | 'ready' | 'deployed' | 'archived';
  accuracy: number;
  trainingDate: string;
  datasetSize: number;
  epochs: number;
  metrics: AITrainingMetrics[];
}

export interface Dataset {
  id: string;
  name: string;
  imageCount: number;
  labeledCount: number;
  categories: string[];
  createdAt: string;
  updatedAt: string;
  status: 'processing' | 'ready' | 'error';
  size: string;
}

export interface DatasetImage {
  id: string;
  url: string;
  labels: string[];
  boundingBoxes?: BoundingBox[];
  isLabeled: boolean;
  confidence?: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  confidence: number;
}

export interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  revenueGrowth: number;
  orderGrowth: number;
  aiAccuracy: number;
  systemHealth: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  token?: string | null;
  role: 'admin' | 'user';
  user?: User;
  expiresAt?: string;
}
