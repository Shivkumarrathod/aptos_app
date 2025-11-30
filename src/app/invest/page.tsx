// {"id":"84271","variant":"standard","title":"My Pools Page"}
"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
// import { useWalletClient } from "@thalalabs/surf/hooks";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

import { CardContent } from "@/components/ui/card";
import { aptosClient } from "@/utils/aptosClient";
import { MESSAGE_BOARD_ABI as POOLING_ABI } from "@/utils/message_board_abi";

type Contributor = {
  address: string;
  amount: number;
  fraction: number;
};

type Pool = {
  id: number;
  creator: string;
  name: string;
  description: string;
  price: number;
  stake_price: number;
  image_url: string;
  contributed: number;
  contributors: Contributor[];
};

export default function MyPoolsPage() {
  const { account } = useWallet();
//   const { client } = useWalletClient();

  const [localPools, setLocalPools] = useState<Pool[]>([]);

  const moduleOwnerAddress = POOLING_ABI.address;

  // Load local pools
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("local_pools") || "[]");
    setLocalPools(stored);
  }, []);

  // Fetch on-chain pools created by this user
  const { data: myPoolsOnChain = [] } = useQuery<Pool[]>({
    queryKey: ["my-pools", account?.address],
    queryFn: async () => {
      if (!account?.address) return [];

      try {
        const result = await aptosClient().view({
          payload: {
            function: `${moduleOwnerAddress}::message_board::get_pools_by_creator`,
            typeArguments: [],
            functionArguments: [moduleOwnerAddress, account.address],
          },
        });

        const offline = localPools.filter(
          (p) => p.creator === account.address?.toString()
        );

        return [...(result as Pool[]), ...offline];
      } catch (err) {
        return localPools.filter(
          (p) => p.creator === account.address?.toString()
        );
      }
    },
    enabled: !!account?.address,
    refetchInterval: 5000,
  });

  return (
    <div className="relative bg-neutral-900 text-white min-h-screen pl-20 pt-5">
      <h2 className="text-2xl font-bold mb-6">My Pools</h2>

      <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {myPoolsOnChain.length === 0 && (
          <p className="text-neutral-400">No pools created</p>
        )}

        {myPoolsOnChain.map((p: Pool) => (
          <motion.div
            key={p.id}
            className="bg-white/10 backdrop-blur-xl border border-neutral-700 rounded-3xl shadow-lg"
          >
            <CardContent className="p-5 flex flex-col gap-2">
              <img
                src={p.image_url}
                className="rounded-xl w-full h-40 object-cover"
              />
              <div className="font-bold text-lg">{p.name}</div>
              <div>{p.description}</div>
              <div>Price: {p.price}</div>
              <div>Stake: {p.stake_price}</div>
              <div>Contributed: {p.contributed}</div>
            </CardContent>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
