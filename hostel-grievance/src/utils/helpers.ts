import { ComplaintStatus, ComplaintCategory, Priority } from '../types';

export const statusConfig: Record<ComplaintStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: 'Pending', color: 'text-amber-700', bg: 'bg-amber-100', icon: 'fa-clock' },
  in_progress: { label: 'In Progress', color: 'text-blue-700', bg: 'bg-blue-100', icon: 'fa-spinner' },
  completed: { label: 'Completed', color: 'text-emerald-700', bg: 'bg-emerald-100', icon: 'fa-circle-check' },
  rejected: { label: 'Rejected', color: 'text-rose-700', bg: 'bg-rose-100', icon: 'fa-circle-xmark' },
};

export const priorityConfig: Record<Priority, { label: string; color: string; bg: string; dot: string }> = {
  low: { label: 'Low', color: 'text-slate-600', bg: 'bg-slate-100', dot: 'bg-slate-400' },
  medium: { label: 'Medium', color: 'text-amber-600', bg: 'bg-amber-50', dot: 'bg-amber-400' },
  high: { label: 'High', color: 'text-rose-600', bg: 'bg-rose-50', dot: 'bg-rose-500' },
};

export const categoryConfig: Record<ComplaintCategory, { label: string; icon: string; color: string }> = {
  maintenance: { label: 'Maintenance', icon: 'fa-wrench', color: 'text-orange-500' },
  food: { label: 'Food & Mess', icon: 'fa-utensils', color: 'text-yellow-500' },
  security: { label: 'Security', icon: 'fa-shield-halved', color: 'text-red-500' },
  cleanliness: { label: 'Cleanliness', icon: 'fa-broom', color: 'text-teal-500' },
  wifi: { label: 'Wi-Fi / Internet', icon: 'fa-wifi', color: 'text-blue-500' },
  electricity: { label: 'Electricity', icon: 'fa-bolt', color: 'text-purple-500' },
  water: { label: 'Water Supply', icon: 'fa-droplet', color: 'text-cyan-500' },
  roommate: { label: 'Roommate Issue', icon: 'fa-people-arrows', color: 'text-pink-500' },
  staff: { label: 'Staff Behavior', icon: 'fa-user-tie', color: 'text-indigo-500' },
  other: { label: 'Other', icon: 'fa-ellipsis', color: 'text-slate-500' },
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const generateId = () => Math.random().toString(36).slice(2, 10);

export const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const avatarColors = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500', 'bg-rose-500',
  'bg-amber-500', 'bg-cyan-500', 'bg-pink-500', 'bg-indigo-500',
];
export const getAvatarColor = (id: string) => avatarColors[id.charCodeAt(0) % avatarColors.length];
