"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useWalletClient } from "@thalalabs/surf/hooks";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";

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

export default function PoolingPage() {
  const { account } = useWallet();
  const { client } = useWalletClient();
  const queryClient = useQueryClient();

  const [poolName, setPoolName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stake, setStake] = useState("");
  const [imageURL, setImageURL] = useState("");
  const [search, setSearch] = useState("");

  const [localPools, setLocalPools] = useState<Pool[]>([]);

  const moduleOwnerAddress = POOLING_ABI.address;

  /* LOAD LOCAL STORAGE POOLS */
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("local_pools") || "[]");
    setLocalPools(stored);
  }, []);

  /* SAVE POOLS TO LOCAL STORAGE */
  const saveLocalPool = (pool: Pool) => {
    const updated = [...localPools, pool];
    localStorage.setItem("local_pools", JSON.stringify(updated));
    setLocalPools(updated);
  };

  /* CREATE POOL */
  const createPool = async () => {
    if (!client) return;

    try {
      const txn = await client.useABI(POOLING_ABI).create_pool({
        type_arguments: [],
        arguments: [poolName, description, Number(price), Number(stake), imageURL],
      });

      await aptosClient().waitForTransaction({ transactionHash: txn.hash });
      toast({ title: "Pool Created Successfully" });

      // Save locally
      const offlinePool: Pool = {
        id: Date.now(),
        creator: account?.address?.toString() || "",
        name: poolName,
        description,
        price: Number(price),
        stake_price: Number(stake),
        image_url: imageURL,
        contributed: 0,
        contributors: [],
      };

      saveLocalPool(offlinePool);

      // Refresh real data
      queryClient.invalidateQueries({ queryKey: ["all-pools"] });
      queryClient.invalidateQueries({ queryKey: ["my-pools"] });

      // Reset form
      setPoolName("");
      setDescription("");
      setPrice("");
      setStake("");
      setImageURL("");
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Failed to create pool" });
    }
  };

  /* FETCH ALL POOLS FROM CONTRACT */
  const { data: chainPools = [] } = useQuery<Pool[]>({
    queryKey: ["all-pools"],
    queryFn: async () => {
      try {
        const result = await aptosClient().view({
          payload: {
            function: `${moduleOwnerAddress}::message_board::get_all_pools`,
            typeArguments: [],
            functionArguments: [moduleOwnerAddress],
          },
        });
        return result as Pool[];
      } catch (err) {
        console.error("Error loading pools:", err);
        return [];
      }
    },
    refetchInterval: 5000,
  });

  /* MERGE LOCAL + ONCHAIN */
  const allPools = [...chainPools, ...localPools];

  const filteredPools = allPools.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.creator.toLowerCase().includes(search.toLowerCase())
  );

  /* FETCH MY POOLS */
//   const { data: myPools = [] } = useQuery<Pool[]>({
//     queryKey: ["my-pools", account?.address],
//     queryFn: async () => {
//       if (!account?.address) return [];

//       try {
//         const result = await aptosClient().view({
//           payload: {
//             function: `${moduleOwnerAddress}::message_board::get_pools_by_creator`,
//             typeArguments: [],
//             functionArguments: [moduleOwnerAddress, account.address],
//           },
//         });

//         // Include offline ones too
//         const offline = localPools.filter((p) => p.creator === account.address?.toString());

//         return [...(result as Pool[]), ...offline];
//       } catch (err) {
//         return localPools.filter((p) => p.creator === account.address?.toString());
//       }
//     },
//     enabled: !!account?.address,
//     refetchInterval: 5000,
//   });

  return (
    <div className="relative bg-neutral-900 text-white min-h-screen pl-20 pt-5">
      <div className="flex gap-4 p-2 mb-6">
        {/* CREATE POOL DIALOG */}
        <Dialog>
          <DialogTrigger asChild>
            <Button className="px-6 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-black font-semibold">
              Create Pool
            </Button>
          </DialogTrigger>

          <DialogContent className="bg-neutral-800 border border-neutral-700 text-white rounded-2xl">
            <DialogHeader>
              <DialogTitle>Create New Asset Pool</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-4 mt-2">
              <Input
                placeholder="Pool Name"
                value={poolName}
                onChange={(e) => setPoolName(e.target.value)}
                className="bg-neutral-700 text-white placeholder:text-neutral-400"
              />

              <Input
                placeholder="Pool Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-neutral-700 text-white placeholder:text-neutral-400"
              />

              <Input
                type="number"
                placeholder="Total Price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="bg-neutral-700 text-white placeholder:text-neutral-400"
              />

              <Input
                type="number"
                placeholder="Stake Price"
                value={stake}
                onChange={(e) => setStake(e.target.value)}
                className="bg-neutral-700 text-white placeholder:text-neutral-400"
              />

              <Input
                placeholder="Image URL"
                value={imageURL}
                onChange={(e) => setImageURL(e.target.value)}
                className="bg-neutral-700 text-white placeholder:text-neutral-400"
              />

              <Button
                disabled={!client || !poolName || !price || !stake}
                onClick={createPool}
                className="bg-green-500 hover:bg-green-600 text-black mt-2"
              >
                Submit
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Input
          placeholder="Search Pool by name or creator"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-neutral-700 text-white placeholder:text-neutral-400 flex-1"
        />
      </div>

      {/* ALL POOLS */}
      <h2 className="text-2xl font-bold mb-3">All Pools</h2>
      <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredPools.length === 0 && <p>No pools found</p>}

        {filteredPools.map((p: Pool) => (
          <motion.div
            key={p.id}
            className="bg-white/10 backdrop-blur-xl border border-neutral-700 rounded-3xl shadow-lg"
          >
            <CardContent className="p-5 flex flex-col gap-2">
              <img src={p.image_url} className="rounded-xl w-full h-40 object-cover" />
              <div className="font-bold text-lg">{p.name}</div>
              <div>{p.description}</div>
              <div>Price: {p.price}</div>
              <div>Stake: {p.stake_price}</div>
              <div>Contributed: {p.contributed}</div>
              <div className="text-xs text-neutral-400">Creator: {p.creator}</div>
            </CardContent>
          </motion.div>
        ))}
      </motion.div>

      
    </div>
  );
}
