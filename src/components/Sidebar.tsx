"use client";

import Link from "next/link";
import { FC, ReactNode } from "react";
import { Home, Coins, Layers3, Settings } from "lucide-react";

interface SidebarItemProps {
  icon: ReactNode;
  href?: string;
  tooltip: string;
  onClick?: () => void;
}

const SidebarItem: FC<SidebarItemProps> = ({ icon, href, tooltip, onClick }) => {
  if (href) {
    return (
      <Link
        href={href}
        className="group relative flex items-center justify-center w-12 h-12 rounded-xl hover:bg-white/10 transition-all text-white"
      >
        {icon}
        <span className="absolute left-16 opacity-0 group-hover:opacity-100 bg-white text-black text-sm px-2 py-1 rounded-md shadow-lg whitespace-nowrap transition-all duration-200">
          {tooltip}
        </span>
      </Link>
    );
  }

  return (
    <button
      onClick={onClick}
      className="group relative flex items-center justify-center w-12 h-12 rounded-xl hover:bg-white/10 transition-all text-white"
    >
      {icon}
      <span className="absolute left-16 opacity-0 group-hover:opacity-100 bg-white text-black text-sm px-2 py-1 rounded-md shadow-lg whitespace-nowrap transition-all duration-200">
        {tooltip}
      </span>
    </button>
  );
};

const Sidebar: FC = () => {

  return (
    <div className="flex flex-col justify-between items-center w-20 bg-black/90 shadow-xl py-6 fixed h-full z-50 border-r border-white/10 backdrop-blur-xl">

      {/* Top Section */}
      <div className="flex flex-col items-center space-y-8">
        <h1 className="text-xl font-extrabold text-green-700 tracking-wider">FE</h1>

        <SidebarItem icon={<Home size={24} />} href="/" tooltip="Home" />
        <SidebarItem icon={<Layers3 size={24} />} href="/pools" tooltip="EMI Pools" />
        <SidebarItem icon={<Coins size={24} />} href="/invest" tooltip="My Investments" />
        {/* <SidebarItem icon={<Wallet size={24} />} href="/wallet" tooltip="Wallet" /> */}
        <SidebarItem icon={<Settings size={24} />} href="/settings" tooltip="Settings" />
      </div>

      {/* Bottom Wallet Section */}
        
    </div>
  );
};

export default Sidebar;
