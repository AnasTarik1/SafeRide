export interface Ride {
  id: string;
  passengerId: string;
  driverId?: string;
  pickupLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  destinationLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  status: 'pending' | 'accepted' | 'ongoing' | 'completed' | 'cancelled';
  price: number;
}