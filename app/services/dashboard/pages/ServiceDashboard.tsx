"use client";

import React, { useState } from "react";
import {
  FaTachometerAlt,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaToggleOn,
  FaBars,
} from "react-icons/fa";
import { MdLeaderboard } from "react-icons/md";
import { SiGreatlearning } from "react-icons/si";
import { GiGrowth } from "react-icons/gi";
import { BsCashStack } from "react-icons/bs";
import { useSelector } from "react-redux";
import { store } from "../../../../redux/store";
import Sidebar from "./../layout/Sidebar";
import dynamic from "next/dynamic";
import DashboardLayout from "./../layout/DashboardLayout";

// Dynamically import NotificationIcon to disable SSR (avoids hydration mismatch)
// const NotificationIcon= dynamic(
//   () => import("../../../context/Notification").then((mod) => mod.NotificationIcon),
//   { ssr: false }
// );

import Notification from "./component/Notifications";
// Page Components
import DashboardKpi from "./component/DashboardKpi";
// import Notifications from "./component/Notifications";
import PaymentDetails from "./component/PaymentDetails";
import AddServices from "./component/AddServices"
import AllServices from "./component/AllServices";





  const dashboardMenu = [
    { name: "DashboardKpi", icon: <FaTachometerAlt />, label: "Dashboard" },
    { name: "Notifications", icon: <FaBell />, label: "Notifications icons " },
    

    { name: "Payment", icon: <BsCashStack />, label: "Payment Details" },
    { name: "AddService", icon: <FaPlus />, label: "Services" },
    { name: "Logout", icon: <FaSignOutAlt />, label: "Logout" },
  ];






const ServiceDashboard = () => {
  // const user = useSelector((state: store) => state.auth.user);
  const [activePage, setActivePage] = useState("DashboardKpi");

  // const getMenuByRole = (role: string) => {
  //   switch (role) {
  //     case "doctor":
  //       return doctorMenu;
  //     case "radiology":
  //       return radiologyMenu;
  //       case "hospital":
  //           return hospitalMenu;
  //     default:
  //       return [];
  //   }
  // };

  

  const renderPage = () => {
    switch (activePage) {
      case "DashboardKpi":
        return <DashboardKpi />;
      case "Notifications":
        return <Notification/>;
      case "Payment":
        return <PaymentDetails />;
    case "AddService":
        return <AddServices/>
    case "AllService":
      return <AllServices/>
      default:
        return <div>Page Not Found</div>;
    }
  };

  const menu = dashboardMenu;

  return (
    <DashboardLayout
      sidebar={
        <Sidebar
          menu={menu}
          activePage={activePage}
          setActivePage={setActivePage}
          userName={""}
        />
      }
    >
      {renderPage()}
    </DashboardLayout>
  );
};

export default ServiceDashboard;
