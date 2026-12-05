export const getBgColor = () => {
  const bgarr = [
    "#b73e3e",
    "#5b45b0",
    "#7f167f",
    "#735f32",
    "#1d2569",
    "#285430",
    "#f6b100",
    "#025cca",
    "#be3e3f",
    "#02ca3a",
  ];
  const randomBg = Math.floor(Math.random() * bgarr.length);
  const color = bgarr[randomBg];
  return color;
};

export const getAvatarName = (name) => {
  if(!name) return "";

  // First letter of the first and last word: "Ananya Bansal" -> "AB"
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map(word => word.charAt(0)).join("").toUpperCase();
}

// The page each role lands on after logging in.
// Accounts waiting for an admin go to the waiting page.
export const getHomeRoute = (role, status) => {
  if (status === "Pending" || !role) return "/pending";
  if (role === "Kitchen") return "/kitchen";
  if (role === "Waiter") return "/waiter";
  return "/home";
};

// Text shown when hovering the Dashboard button
export const getDashboardTitle = (role, status) => {
  if (status === "Pending" || !role) return "Your account is waiting for admin approval";
  return `Open ${role} dashboard`;
};

export const formatDate = (date) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}, ${date.getFullYear()}`;
};

export const formatDateAndTime = (date) => {
  const dateAndTime = new Date(date).toLocaleString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata"
  })

  return dateAndTime;
}