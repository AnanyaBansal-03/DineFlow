import React from "react";
import { IoArrowBackOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(-1)}
      aria-label="Go back"
      title="Back"
      className="flex-shrink-0 h-9 w-9 !p-0 flex items-center justify-center rounded-full bg-[#262626] hover:bg-[#333] border border-gray-700 hover:border-yellow-400/60 text-yellow-400 transition"
    >
      <IoArrowBackOutline className="text-lg" />
    </button>
  );
};

export default BackButton;
