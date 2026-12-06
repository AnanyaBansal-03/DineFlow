import React from "react";
import BackButton from "./BackButton";

// One header for Orders, Tables, Menu and Staff: back button, title, and optional actions on the right.
// The content is limited to the same max width as the dashboards so every page lines up.
const PageHeader = ({ title, subtitle, children }) => (
  <div className="bg-[#1E1E1E] border-b border-gray-800 flex-shrink-0">
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-x-4 gap-y-3 flex-wrap">
      <div className="flex items-center gap-4 min-w-0">
        <BackButton />
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-yellow-400 leading-tight">{title}</h1>
          {subtitle && <p className="text-gray-400 text-sm mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children && (
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto hide-scrollbar max-w-full">{children}</div>
      )}
    </div>
  </div>
);

export default PageHeader;
