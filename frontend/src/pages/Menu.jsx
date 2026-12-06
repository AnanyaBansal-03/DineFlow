import React, { useEffect, useState } from "react";
import BottomNav from "../components/shared/BottomNav";
import PageHeader from "../components/shared/PageHeader";
import MenuContainer from "../components/menu/MenuContainer";
import { menus } from "../constants";

const Menu = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    document.title = "DineFlow | Menu";
  }, []);

  const categories = menus.map(menu => menu.name);

  return (
    <div className="h-screen bg-[#121212] flex flex-col overflow-hidden">
      
      <PageHeader title="Menu" subtitle="Browse our dishes by category" />

      {/* Category Tabs */}
      <div className="bg-[#1A1A1A] border-b border-gray-800 flex-shrink-0 overflow-x-auto hide-scrollbar">
        <div className="flex items-center gap-2 min-w-max max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap ${
              selectedCategory === "all"
                ? "bg-yellow-400 text-black"
                : "bg-[#262626] text-gray-300 hover:bg-[#2f2f2f]"
            }`}
          >
            📋 All Items
          </button>
          
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                selectedCategory === category
                  ? "bg-yellow-400 text-black"
                  : "bg-[#262626] text-gray-300 hover:bg-[#2f2f2f]"
              }`}
            >
              {category === "Starters" && "🍲 "}
              {category === "Main Course" && "🍛 "}
              {category === "Beverages" && "🍹 "}
              {category === "Soups" && "🍜 "}
              {category === "Desserts" && "🍰 "}
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content - Added bottom padding to prevent BottomNav overlap */}
      <div className="flex-1 overflow-y-auto">
        <div className="pb-32 max-w-[1440px] mx-auto w-full">
          <MenuContainer 
            selectedCategory={selectedCategory}
            showAddButton={false}
          />
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Menu;