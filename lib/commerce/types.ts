/** UI-facing commerce domain types (not Prisma models). */

export type MoneyCents = number;

export type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
};

export type Variant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string | null;
  stock: number;
  /** Effective unit price in cents (variant override or product price). */
  price: MoneyCents;
  productId: string;
};

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: MoneyCents;
  compareAtPrice: MoneyCents | null;
  featured: boolean;
  isNew: boolean;
  published: boolean;
  category: CategorySummary;
  primaryImage: ProductImage | null;
  images: ProductImage[];
};

export type ReviewSummary = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
  userName: string | null;
};

export type ProductDetail = Product & {
  story: string | null;
  variants: Variant[];
  averageRating: number | null;
  reviewCount: number;
  reviews: ReviewSummary[];
};

export type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  featured: boolean;
  products?: Product[];
};

export type CartLine = {
  id: string;
  quantity: number;
  variant: Variant & {
    product: {
      id: string;
      name: string;
      slug: string;
      primaryImage: ProductImage | null;
    };
  };
  lineTotal: MoneyCents;
};

export type Cart = {
  id: string;
  userId: string | null;
  guestToken: string | null;
  items: CartLine[];
  itemCount: number;
  subtotal: MoneyCents;
  updatedAt: string;
};

export type ShippingAddress = {
  fullName: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string | null;
};

export type OrderItem = {
  id: string;
  productName: string;
  variantLabel: string;
  unitPrice: MoneyCents;
  quantity: number;
  variantId: string;
};

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "FULFILLED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentProvider = "SSLCOMMERZ" | "STRIPE" | "DEMO";

export type Order = {
  id: string;
  orderNumber: string;
  email: string;
  status: OrderStatus;
  subtotal: MoneyCents;
  shipping: MoneyCents;
  tax: MoneyCents;
  total: MoneyCents;
  currency: string;
  paymentProvider: PaymentProvider | null;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  createdAt: string;
  stripeSessionId: string | null;
  sslTranId: string | null;
};

export type LookbookItem = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  sortOrder: number;
  product: {
    id: string;
    name: string;
    slug: string;
  } | null;
};

export type ListProductsParams = {
  categorySlug?: string;
  collectionSlug?: string;
  featured?: boolean;
  isNew?: boolean;
  search?: string;
  size?: string;
  color?: string;
  take?: number;
  skip?: number;
};
