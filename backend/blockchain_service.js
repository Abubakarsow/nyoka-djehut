// Simulated Blockchain Service for Demo Mode
// This simulates blockchain behavior without real crypto
// Can be easily switched to real Polygon blockchain later

class SimulatedBlockchain {
    constructor() {
        this.transactions = [];
        this.platformWallet = {
            address: '0xPLATFORM_WALLET_DEMO',
            balance: 0 // Platform commission balance
        };
    }

    // Generate a fake transaction hash
    generateTxHash() {
        return '0x' + Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15);
    }

    // Create escrow transaction
    async createEscrowTransaction(buyerId, sellerId, productId, amount) {
        const commission = Math.floor(amount * 0.05); // 5% commission
        const sellerAmount = amount - commission;
        const totalPaid = amount;

        const transaction = {
            txHash: this.generateTxHash(),
            buyerId,
            sellerId,
            productId,
            amount: sellerAmount,
            commission,
            totalPaid,
            status: 'pending',
            createdAt: new Date().toISOString(),
            confirmedAt: null,
            blockNumber: Math.floor(Math.random() * 1000000)
        };

        this.transactions.push(transaction);

        // Add commission to platform wallet immediately
        this.platformWallet.balance += commission;

        console.log(`[BLOCKCHAIN] Transaction created: ${transaction.txHash}`);
        console.log(`[BLOCKCHAIN] Amount locked in escrow: ${sellerAmount}`);
        console.log(`[BLOCKCHAIN] Commission sent to platform: ${commission}`);

        return transaction;
    }

    // Buyer confirms receipt - release funds to seller
    async confirmReceipt(txHash) {
        const transaction = this.transactions.find(tx => tx.txHash === txHash);

        if (!transaction) {
            throw new Error('Transaction not found');
        }

        if (transaction.status !== 'pending') {
            throw new Error('Transaction already processed');
        }

        transaction.status = 'confirmed';
        transaction.confirmedAt = new Date().toISOString();

        console.log(`[BLOCKCHAIN] Funds released to seller: ${transaction.amount}`);
        console.log(`[BLOCKCHAIN] Transaction confirmed: ${txHash}`);

        return transaction;
    }

    // Dispute transaction
    async disputeTransaction(txHash, reason) {
        const transaction = this.transactions.find(tx => tx.txHash === txHash);

        if (!transaction) {
            throw new Error('Transaction not found');
        }

        if (transaction.status !== 'pending') {
            throw new Error('Cannot dispute processed transaction');
        }

        transaction.status = 'disputed';
        transaction.disputeReason = reason;
        transaction.disputedAt = new Date().toISOString();

        console.log(`[BLOCKCHAIN] Transaction disputed: ${txHash}`);
        console.log(`[BLOCKCHAIN] Reason: ${reason}`);

        return transaction;
    }

    // Admin refund to buyer (full refund including commission)
    async refundBuyer(txHash) {
        const transaction = this.transactions.find(tx => tx.txHash === txHash);

        if (!transaction) {
            throw new Error('Transaction not found');
        }

        if (transaction.status === 'refunded') {
            throw new Error('Transaction already refunded');
        }

        transaction.status = 'refunded';
        transaction.refundedAt = new Date().toISOString();

        console.log(`[BLOCKCHAIN] Transaction refunded: ${txHash}`);
        console.log(`[BLOCKCHAIN] Amount returned to buyer: ${transaction.totalPaid}`);

        return transaction;
    }

    // Buyer cancels transaction (gets money back minus 5% commission)
    async cancelTransaction(txHash) {
        const transaction = this.transactions.find(tx => tx.txHash === txHash);

        if (!transaction) {
            throw new Error('Transaction not found');
        }

        if (transaction.status !== 'pending') {
            throw new Error('Can only cancel pending transactions');
        }

        transaction.status = 'cancelled';
        transaction.cancelledAt = new Date().toISOString();
        transaction.refundAmount = transaction.amount; // Buyer gets back the amount (not the commission)

        console.log(`[BLOCKCHAIN] Transaction cancelled: ${txHash}`);
        console.log(`[BLOCKCHAIN] Refund to buyer: ${transaction.amount} (Commission ${transaction.commission} kept by platform)`);

        return transaction;
    }

    // Get transaction by hash
    getTransaction(txHash) {
        return this.transactions.find(tx => tx.txHash === txHash);
    }

    // Get all transactions for a user
    getUserTransactions(userId) {
        return this.transactions.filter(
            tx => tx.buyerId === userId || tx.sellerId === userId
        );
    }

    // Get platform commission balance
    getPlatformBalance() {
        return this.platformWallet.balance;
    }

    // Get all pending transactions
    getPendingTransactions() {
        return this.transactions.filter(tx => tx.status === 'pending');
    }

    // Get all disputed transactions
    getDisputedTransactions() {
        return this.transactions.filter(tx => tx.status === 'disputed');
    }
}

// Export singleton instance
const blockchain = new SimulatedBlockchain();

module.exports = blockchain;
