export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  id?: string;
  whatsappNumber: string;
  doorDashUrl: string;
  uberEatsUrl: string;
  openingHours: string;
  updatedAt: number;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  createdAt: number;
}
