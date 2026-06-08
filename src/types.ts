export type CarCategory = "SUV" | "Sedan" | "Sport" | "Electric" | "Compact";

export interface Car {
  id: string;
  brand: string;
  name: string;
  description: string;
  pricePerDay: number;
  category: CarCategory;
  imageUrl: string;
  transmission: "manual" | "automatic";
  fuelType: "electric" | "petrol" | "diesel" | "hybrid";
  seats: number;
  isAvailable: boolean;
  isUnderMaintenance: boolean;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export interface Booking {
  id: string;
  carId: string;
  carName: string;
  carImage: string;
  userId: string;
  userEmail: string;
  userName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export type UserRole = "client" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}
