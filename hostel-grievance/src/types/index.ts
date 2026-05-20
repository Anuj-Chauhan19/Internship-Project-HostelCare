export type Role = 'admin' | 'student';

export type ComplaintStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export type ComplaintCategory =
  | 'maintenance'
  | 'food'
  | 'security'
  | 'cleanliness'
  | 'wifi'
  | 'electricity'
  | 'water'
  | 'roommate'
  | 'staff'
  | 'other';

export type Priority = 'low' | 'medium' | 'high';

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  roomNumber: string;
  hostelBlock: string;
  course: string;
  year: number;
  rollNumber: string;
  joinDate: string;
  status: 'active' | 'inactive';
  password: string;
}

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  hostelBlock: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  priority: Priority;
  createdAt: string;
  updatedAt: string;
  adminNote?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  studentId?: string;
}
