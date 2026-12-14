export interface Item {
  id: string;
  title: string;
  category: string;
  price: number;
  originalPrice: number;
  condition: string;
  description: string;
  campus: string;
  location: string;
  sellerName: string;
  emoji: string;
  color: string;
  status: string;
  views: number;
  createdAt: string;
}

export interface Task {
  id: string;
  type: string;
  title: string;
  description: string;
  location: string;
  deadline: string;
  reward: number;
  publisherName: string;
  status: string;
  acceptorName: string;
  createdAt: string;
}

export interface Service {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  unit: string;
  provider: string;
  rating: number;
  orders: number;
  campus: string;
  emoji: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  studentId: string;
  phone: string;
  campus: string;
  avatar: string;
  joinedAt: string;
}

export interface Order {
  id: string;
  taskId: string;
  title: string;
  reward: number;
  acceptor: string;
  status: string;
  createdAt: string;
}

export interface Stats {
  items: number;
  tasks: number;
  services: number;
  users: number;
  completed: number;
}

export interface BootstrapData {
  ok: boolean;
  items: Item[];
  tasks: Task[];
  services: Service[];
  users: User[];
  orders?: Order[];
  stats: Stats;
}

export type Page = 'home' | 'market' | 'errands' | 'services' | 'profile';

export type Notify = (message: string, type?: 'success' | 'error') => void;

export interface PageProps {
  notify: Notify;
  user: User | null;
  globalQuery: string;
  refresh: () => Promise<void>;
  onRequireLogin: () => void;
}
