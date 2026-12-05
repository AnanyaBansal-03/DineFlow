import React from "react";

// Same look as the Admin dashboard cards: dark card, big number, tinted icon circle
const TONES = {
  yellow: { icon: "bg-yellow-400/10 text-yellow-400", hover: "hover:border-yellow-500/30", sub: "text-yellow-400" },
  green: { icon: "bg-green-500/10 text-green-500", hover: "hover:border-green-500/30", sub: "text-green-400" },
  blue: { icon: "bg-blue-500/10 text-blue-500", hover: "hover:border-blue-500/30", sub: "text-blue-400" },
  orange: { icon: "bg-orange-500/10 text-orange-400", hover: "hover:border-orange-500/30", sub: "text-orange-400" },
  red: { icon: "bg-red-500/10 text-red-500", hover: "hover:border-red-500/30", sub: "text-red-400" },
};

const StatCard = ({ label, value, sub, icon, tone = "yellow", pulse = false }) => {
  const t = TONES[tone] || TONES.yellow;
  return (
    <div className={`bg-[#1E1E1E] rounded-xl p-4 sm:p-5 border border-gray-800 ${t.hover} transition`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-gray-400 text-sm">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-1 truncate">{value}</p>
          {sub && <p className={`${t.sub} text-xs mt-1 truncate`}>{sub}</p>}
        </div>
        <div
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center flex-shrink-0 ${t.icon} ${
            pulse ? "animate-pulse" : ""
          }`}
        >
          {React.createElement(icon, { className: "text-xl sm:text-2xl" })}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
