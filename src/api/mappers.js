// Converts the JSON returned by the backend into the shape the existing React components expect.
export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80';

const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
const shortDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

export const dateRange = (start, end) =>
  `${shortDate(start)} – ${shortDate(end)}, ${new Date(end + 'T00:00:00').getFullYear()}`;

export const budgetText = (min, max) =>
  min != null && min !== max ? `${money(min)} – ${money(max)}` : money(max);

export function tripFromApi(t) {
  const host = t.host || {};
  return {
    id: String(t.id),
    title: t.title,
    place: t.destination,
    date: dateRange(t.startDate, t.endDate),
    days: `${t.durationDays} day${t.durationDays === 1 ? '' : 's'}`,
    budget: budgetText(t.budgetMin, t.budgetMax),
    people: `${t.filledSpots} / ${t.capacity}`,
    tag: t.category || 'Trip',
    rating: host.ratingCount > 0 ? Number(host.rating).toFixed(1) : 'New',
    host: host.fullName || 'Host',
    hostId: host.id,
    avatar: host.initials || '?',
    hostAvatarUrl: host.avatarUrl,
    image: t.imageUrl || FALLBACK_IMAGE,
    description: t.description,
    interests: t.interests || [],
    status: t.status,
    savedByMe: !!t.savedByMe,
    myRequestStatus: t.myRequestStatus || null,
    capacity: t.capacity,
    filledSpots: t.filledSpots,
    spotsLeft: t.spotsLeft,
    startDate: t.startDate,
    endDate: t.endDate,
    budgetMin: t.budgetMin,
    budgetMax: t.budgetMax,
  };
}

export const BUDGET_OPTIONS = [
  { label: 'Any budget', params: {} },
  { label: 'Under ₹10,000', params: { maxBudget: 10000 } },
  { label: '₹10,000 – ₹20,000', params: { minBudget: 10000, maxBudget: 20000 } },
  { label: 'Above ₹20,000', params: { minBudget: 20000 } },
];

export const CATEGORIES = ['Nature escape', 'Culture & heritage', 'Adventure', 'Beach'];

export const statusLabel = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase().replace('_', ' ') : '');

/** "Today · 10:30 AM", "Yesterday · 4:15 PM", "3 days ago". */
export function timeAgo(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (days <= 0) return `Today · ${time}`;
  if (days === 1) return `Yesterday · ${time}`;
  return `${days} days ago`;
}

export const parseBudget = (text) => {
  const nums = (String(text).match(/\d[\d,]*/g) || []).map((n) => Number(n.replace(/,/g, '')));
  if (nums.length === 0) return null;
  if (nums.length === 1) return { budgetMin: null, budgetMax: nums[0] };
  return { budgetMin: Math.min(nums[0], nums[1]), budgetMax: Math.max(nums[0], nums[1]) };
};

export const splitTags = (text) =>
  String(text || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
