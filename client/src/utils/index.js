// Format currency in INR
export const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// Format relative time
export const formatRelativeTime = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 7) return formatDate(date);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};

// Validate Indian phone number
export const validatePhone = (phone) => {
  const cleaned = phone.replace(/\s/g, '');
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
};

// Format phone for Firebase (ensure +91 prefix)
export const formatPhoneForFirebase = (phone) => {
  const cleaned = phone.replace(/\s/g, '').replace(/-/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('91')) return `+${cleaned}`;
  return `+91${cleaned}`;
};

// Get initials from name
export const getInitials = (name = '') => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

// Status badge color
export const getStatusColor = (status) => {
  const map = {
    open: 'badge-green',
    closed: 'badge-red',
    completed: 'badge-blue',
    cancelled: 'badge-red',
    pending: 'badge-amber',
    accepted: 'badge-green',
    rejected: 'badge-red',
    present: 'badge-green',
    absent: 'badge-red',
    half_day: 'badge-amber',
    available: 'badge-green',
    busy: 'badge-amber',
    not_available: 'badge-red',
  };
  return map[status] || 'badge-blue';
};

// Work type labels
export const WORK_TYPES = [
  { value: 'harvesting', label: 'Harvesting' },
  { value: 'sowing', label: 'Sowing' },
  { value: 'irrigation', label: 'Irrigation' },
  { value: 'spraying', label: 'Spraying' },
  { value: 'weeding', label: 'Weeding' },
  { value: 'plowing', label: 'Plowing' },
  { value: 'other', label: 'Other' },
];

// Indian states
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

// Skill options for laborers
export const SKILL_OPTIONS = [
  'Tractor Operation', 'Harvesting', 'Sowing', 'Irrigation', 'Pesticide Spraying',
  'Weeding', 'Plowing', 'Transplanting', 'Animal Care', 'Fruit Picking',
  'Vegetable Farming', 'Organic Farming', 'Greenhouse Management',
];

// Truncate text
export const truncate = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};
