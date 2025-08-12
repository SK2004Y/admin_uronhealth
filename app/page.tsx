

"use client";

import React from "react";
import Heading from "./utils/Heading";
import Hero from "./services/components/Hero/Hero";
import dynamic from "next/dynamic";
import AdminDashboard from "./admin/AdminDashboard";

// Lazy-load services section
const ServicesSection = dynamic(
  () => import("./services/components/Hero/ServiceSection"),
  {
    ssr: false,
    loading: () => (
      <div className="text-center py-6 text-gray-500">Loading services...</div>
    ),
  }
);

const Page = () => {
  return (
    <div>
      <Heading
        title="UronHealth"
        description="UronHealth is a platform for discovering doctors, labs, pharmacies, and more."
        keywords="Doctors, Labs, Health, Clinics, UronHealth"
      />
      <head>
        <link rel="icon" href="/company.png" />
      </head>
      {/* Fast FCP content */}
      <Hero />

<AdminDashboard/>
      {/* Lazy load heavier services */}
      <ServicesSection />
    </div>
  );
};

export default Page;
