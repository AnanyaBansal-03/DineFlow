export const minutesSince = (date, now) =>
  Math.max(0, Math.floor((now - new Date(date).getTime()) / 60000));

export const formatWait = (mins) => {
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

export const isToday = (date, now) =>
  new Date(date).toDateString() === new Date(now).toDateString();

export const shortId = (id = "") => id.slice(-4).toUpperCase();
