"use client";

import { motion } from "framer-motion";
import { Coins, Users, CreditCard, Shield } from "lucide-react";
import Link from "next/link";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

export default function HomePage() {
  const { connected, account, connect, disconnect } = useWallet();

  // Safe short address
  const shortAddress = account?.address
    ? `${account.address.toString().slice(0, 6)}...${account.address.toString().slice(-4)}`
    : "";

  return (
    <div className="relative bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-700 text-white overflow-x-hidden min-h-screen">

      {/* Top Right Wallet */}
      <div className="absolute top-6 right-6 z-50">
        {connected && account ? (
          <button
            onClick={() => disconnect?.()} // specify wallet if needed
            className="px-4 py-2 text-xs bg-green-600 rounded-lg hover:bg-green-700 shadow-md transition"
          >
            {shortAddress} - Disconnect
          </button>
        ) : (
          <button
            onClick={() => connect("Petra")} // specify wallet name
            className="px-4 py-2 text-xs bg-white rounded-lg text-black shadow-md transition"
          >
            Connect Wallet
          </button>
        )}
      </div>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-24 px-6 space-y-6">
        <motion.h1
          className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-white"
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          Fractional EMIs, Made Easy
        </motion.h1>

        <motion.p
          className="text-gray-300 max-w-2xl leading-relaxed text-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Buy high-value products with collective contributions from the community.  
          Contributors get fractional ownership tokens, and buyers get their products hassle-free.
        </motion.p>

        <Link href="/pools" passHref>
          <motion.a
            className="px-8 py-3 mt-4 rounded-xl bg-white text-neutral-900 font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-transform inline-block"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            Explore Pools
          </motion.a>
        </Link>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-10 md:px-20 py-12">
        {[
          { icon: <Coins size={36} className="text-yellow-400" />, title: "Collective Funding", text: "Multiple contributors help fund big-ticket purchases, sharing ownership." },
          { icon: <Users size={36} className="text-green-400" />, title: "Fractional Ownership", text: "Contributors earn tokens proportional to their investment." },
          { icon: <CreditCard size={36} className="text-blue-400" />, title: "Seamless EMI", text: "Buyers pay easy EMIs while contributors enjoy rewards." },
          { icon: <Shield size={36} className="text-red-400" />, title: "Secure & Transparent", text: "Smart contracts ensure trust, reward distribution, and anti-default measures." }
        ].map((feature, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="bg-white/10 backdrop-blur-md p-6 rounded-2xl shadow-lg flex flex-col items-center text-center space-y-3"
          >
            <div>{feature.icon}</div>
            <h3 className="font-semibold text-lg">{feature.title}</h3>
            <p className="text-gray-300 text-sm">{feature.text}</p>
          </motion.div>
        ))}
      </section>

      {/* How It Works */}
      <section className="py-16 px-10 md:px-20">
        <motion.h2
          className="text-3xl font-bold text-center mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7 }}
        >
          How It Works
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            { step: "1", title: "Join a Pool", text: "Select a product pool and contribute your funds." },
            { step: "2", title: "Buyer Gets Product", text: "Once the pool is complete, the buyer receives the product via EMI." },
            { step: "3", title: "Earn Rewards", text: "Contributors receive fractional tokens and rewards via Photon." },
          ].map((item, i) => (
            <motion.div
              key={i}
              className="bg-white/10 backdrop-blur-md p-8 rounded-3xl shadow-lg flex flex-col items-center space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
            >
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
                {item.step}
              </div>
              <h3 className="font-semibold text-xl">{item.title}</h3>
              <p className="text-gray-300 text-sm">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 py-6 text-center text-gray-400 text-sm">
        <p>© {new Date().getFullYear()} Fractional EMIs — Powered by Aptos & Photon</p>
      </footer>
    </div>
  );
}
