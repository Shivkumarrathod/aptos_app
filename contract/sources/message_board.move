module message_board_addr::message_board {
   
    use std::string::String;
    use std::vector;
    use std::signer;

    /*****************************
     * CONTRIBUTOR STRUCT
     *****************************/
    struct Contributor has store, copy, drop {
        address: address,
        amount: u64,
        fraction: u64,
    }

    /*****************************
     * POOL STRUCT
     *****************************/
    struct Pool has store, copy, drop {
        id: u64,
        creator: address,
        name: String,
        description: String,
        price: u64,
        stake_price: u64,         // NEW FIELD
        image_url: String,        // NEW FIELD
        contributed: u64,
        contributors: vector<Contributor>,
    }

    /*****************************
     * PUBLIC POOL STORAGE
     *****************************/
    struct PoolStore has key {
        pools: vector<Pool>,
        next_id: u64,
    }

    /*****************************
     * INIT
     *****************************/
    public entry fun init(account: &signer) {
        move_to(account, PoolStore {
            pools: vector::empty<Pool>(),
            next_id: 0,
        });
    }

    /*****************************
     * CREATE POOL
     *****************************/
    public entry fun create_pool(
        account: &signer,
        name: String,
        description: String,
        price: u64,
        stake_price: u64,       // NEW PARAMETER
        image_url: String       // NEW PARAMETER
    ) {
        let creator = signer::address_of(account);

        let store = borrow_global_mut<PoolStore>(creator);

        let new_pool = Pool {
            id: store.next_id,
            creator: creator,
            name: name,
            description: description,
            price: price,
            stake_price: stake_price,     // ADDED
            image_url: image_url,         // ADDED
            contributed: 0,
            contributors: vector::empty<Contributor>(),
        };

        vector::push_back(&mut store.pools, new_pool);

        store.next_id = store.next_id + 1;
    }

    /*****************************
     * VIEW: GET ALL POOLS (PUBLIC)
     *****************************/
    #[view]
    public fun get_all_pools(account: address): vector<Pool> acquires PoolStore {
        borrow_global<PoolStore>(account).pools
    }

    /*****************************
     * VIEW: GET POOLS BY CREATOR
     *****************************/
    #[view]
    public fun get_pools_by_creator(
        account: address,
        creator: address
    ): vector<Pool> acquires PoolStore {
        let result = vector::empty<Pool>();
        let all_pools = &borrow_global<PoolStore>(account).pools;
        let n = vector::length(all_pools);

        let i = 0;
        while (i < n) {
            let p_ref = vector::borrow(all_pools, i);

            if (p_ref.creator == creator) {
                vector::push_back(&mut result, *p_ref);
            };

            i = i + 1;
        };
        result
    }

    /*****************************
     * CONTRIBUTE TO A POOL
    *****************************/
    public entry fun contribute_to_pool(
        account: &signer,
        pool_creator: address,
        pool_id: u64,
        amount: u64
    ) acquires PoolStore {

        let contributor_addr = signer::address_of(account);

        // borrow the creator's PoolStore
        let store = borrow_global_mut<PoolStore>(pool_creator);

        // get mutable pool reference
        let pool_ref = vector::borrow_mut(&mut store.pools, pool_id);

        // update total contribution
        pool_ref.contributed = pool_ref.contributed + amount;

        // check if contributor already exists
        let contributors = &mut pool_ref.contributors;
        let n = vector::length(contributors);

        let i = 0;
        let found = false;

        while (i < n) {
            let c_ref = vector::borrow_mut(contributors, i);

            if (c_ref.address == contributor_addr) {
                // update existing entry
                c_ref.amount = c_ref.amount + amount;
                found = true;
                break;
            };

            i = i + 1;
        };

        // if new contributor → add to vector
        if (!found) {
            let new_entry = Contributor {
                address: contributor_addr,
                amount: amount,
                fraction: amount, // (or calculate based on price)
            };

            vector::push_back(contributors, new_entry);
        };
    }
    
    #[view]
    public fun get_contributors(
        pool_creator: address,
        pool_id: u64
    ): vector<Contributor> acquires PoolStore {
        let store = borrow_global<PoolStore>(pool_creator);
        let pool_ref = vector::borrow(&store.pools, pool_id);
        pool_ref.contributors
    }


}
