export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Bills', 'Others'];

export const CATEGORY_COLORS = {
  Food: '#f59e0b',
  Transport: '#60b8ff',
  Shopping: '#c084fc',
  Health: '#34d399',
  Entertainment: '#f87171',
  Bills: '#fb923c',
  Others: '#94a3b8',
};

export const CATEGORY_ICONS = {
  Food: '🍔',
  Transport: '🚌',
  Shopping: '🛍️',
  Health: '💊',
  Entertainment: '🎮',
  Bills: '📄',
  Others: '📦',
};

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};
