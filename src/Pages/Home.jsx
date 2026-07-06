import React from "react";
import { Link } from "react-router-dom";
import metroVideo from "../assets/metro.mp4";

export default function Home() {
  return (
    <div className="bg-[#FAF7F3] flex flex-col font-sans text-[#3B2E2A] min-h-screen">
      {/* Hero Section */}
      <main className="flex flex-col md:flex-row justify-between items-center flex-1 px-12 lg:px-20 pb-12 gap-10">
        {/* Left Content */}
        <div className="max-w-xl">
          <p className="text-base font-medium mb-2">Introducing Carpe Diem</p>
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
            AI-Driven Train<br />Induction Planning &<br />Scheduling
          </h1>
          <p className="text-lg text-[#6E625C] mb-8">
            Balancing Safety, Speed, and Service, through intelligent scheduling
            solutions for Kochi Metro Rail Limited (KMRL)
          </p>
          <div className="flex gap-4 mb-6">
            {/* Navigate to /add-train */}
            <Link
              to="/add-train"
              className="bg-[#4B3227] text-white px-6 py-3 rounded-full text-lg font-semibold shadow-md hover:bg-[#3a251d] transition"
            >
              Get Started
            </Link>
            <button className="bg-white border border-[#D5CCC2] px-6 py-3 rounded-full text-lg font-medium hover:bg-[#f0ebe6] transition">
              Learn More
            </button>
          </div>
          <p className="text-sm text-[#6E625C]">Developed by Team Carpe Diem</p>
        </div>

        {/* Video */}
        <div className="bg-white rounded-3xl shadow-lg w-full max-w-2xl aspect-video overflow-hidden relative">
          <video
            src={metroVideo}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-[150%] md:w-[135%] object-cover object-center"
          />
        </div>
      </main>
    </div>
  );
} 