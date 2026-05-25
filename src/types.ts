export interface Category {
  id: string;
  name: string;
  image: string;
  order: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  categoryId: string;
  stock: number;
  isBestSeller: boolean;
  isVisible: boolean;
  createdAt: string;
  likes?: boolean;
  reduct?: number;
  rate?: number;
}

export interface Banner {
  id: string;
  image?: string;
  title: string;
  subtitle?: string;
  type: 'home_carousel' | 'promo_banner' | 'category_banner' | 'promo_bar' | 'small_banner';
  targetUrl?: string;
  order: number;
  backgroundColor?: string;
  textColor?: string;
  isActive: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id?: string;
  items: CartItem[];
  customer: {
    firstName: string;
    lastName: string;
    city: string;
    neighborhood: string;
    phone: string;
    deliveryDate: string;
    deliveryTime: string;
  };
  total: number;
  timestamp: string;
}
