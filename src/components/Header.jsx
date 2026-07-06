import React from "react";
import logoImage from "../assets/logo1.jpg";

export default function Header() {
  return (
    <header className="flex justify-between items-center px-12 pt-6 pb-0 bg-[#FAF7F3]">
      {/* Logo + Brand */}
      <div className="flex items-center gap-3">
        {/* Logo Image */}
        <img
          src={logoImage}
          alt="Carpe Diem Logo"
          className="w-12 h-12 rounded-full object-cover shadow-md"
        />
        
        {/* Brand Name */}
        <div className="bg-[#4B3227] text-white rounded-xl px-4 py-1 font-semibold text-sm">
          Carpe Diem
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex gap-10 text-lg font-medium">
        <a href="#solutions" className="hover:underline">Solutions</a>
        <a href="#about" className="hover:underline">About</a>
        <a href="#contact" className="hover:underline">Contact</a>
      </nav>

      {/* CTA Button */}
      <button className="bg-[#4B3227] text-white rounded-full px-5 py-2 font-semibold hover:bg-[#3a251d]">
        Get Started
      </button>
    </header>
  );
}
