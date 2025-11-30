const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const FormData = require('form-data');
const fs = require('fs');
const nodemailer = require('nodemailer');
const FileStorage = require('./fileStorage');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

console.log('Server starting...');
console.log('Using file-based storage (users.json)');

// Multer Setup
const upload = multer({ dest: 'uploads/' });

// Nodemailer Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Routes

// 1. Auth: Signup
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    console.log('Signup attempt:', { name, email, role });

    const existingUser = FileStorage.findUserByEmail(email);
    if (existingUser) {
      console.log('Email already exists:', email);
      return res.status(400).json({ error: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const newUser = FileStorage.createUser({
      name,
      email,
      password: hashedPassword,
      role,
      verificationCode,
      isVerified: false
    });

    console.log('User created successfully:', newUser.id);
    console.log('---------------------------------------------------');
    console.log(`VERIFICATION CODE FOR ${email}: ${verificationCode}`);
    console.log('---------------------------------------------------');

    // Send verification email with code
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@nyoka-djehut.com',
      to: email,
      subject: 'Verify Your Nyoka-Djehut Account',
      html: `
            <h2>Welcome to Nyoka-Djehut!</h2>
            <p>Hello ${name},</p>
            <p>Thank you for signing up. Your verification code is:</p>
            <h1 style="font-size: 32px; letter-spacing: 5px; color: #2e7d32; text-align: center; padding: 20px; background: #f5f5f5; border-radius: 8px;">${verificationCode}</h1>
            <p>Enter this code in the app to verify your account.</p>
            <p>If you didn't create this account, please ignore this email.</p>
        `
    };

    // Try to send email, but don't fail if it doesn't work
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('Email sending failed:', error.message);
      } else {
        console.log('Email sent successfully:', info.response);
      }
    });

    res.status(201).json({ message: 'Verification code sent to email. Check console if email fails.', userId: newUser.id });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Error creating user: ' + error.message });
  }
});

// 2. Auth: Verify Email with 6-digit code
app.post('/api/verify', async (req, res) => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({ error: 'User ID and verification code required' });
    }

    // Find user by ID
    const user = FileStorage.findUserById(userId);

    if (!user) return res.status(400).json({ error: 'User not found' });
    if (user.isVerified) return res.status(400).json({ error: 'User already verified' });
    if (user.verificationCode !== code) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    const updatedUser = FileStorage.updateUser(user.id, {
      isVerified: true,
      verificationCode: undefined
    });

    // Create financial wallet for the user
    const wallets = JSON.parse(fs.readFileSync('./wallets.json', 'utf-8'));

    // Check if wallet already exists
    const existingWallet = wallets.find(w => w.userId === user.id);
    if (!existingWallet) {
      const newWallet = {
        userId: user.id,
        balance: 0,
        currency: 'SLL', // Sierra Leone Leone
        createdAt: new Date().toISOString(),
        transactions: []
      };
      wallets.push(newWallet);
      fs.writeFileSync('./wallets.json', JSON.stringify(wallets, null, 2));
      console.log(`[WALLET] Created wallet for user ${user.id} (${user.name})`);
    }

    res.json({ message: 'Account verified successfully', user: { id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, role: updatedUser.role } });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// 3. Auth: Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = FileStorage.findUserByEmail(email);
    if (!user) return res.status(400).json({ error: 'User not found' });

    if (!user.isVerified) return res.status(400).json({ error: 'Please verify your email first' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isPrimarySuperAdmin: user.isPrimarySuperAdmin
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Error logging in' });
  }
});

// 4. Auth: Change Password
app.post('/api/change-password', async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const user = FileStorage.findUserById(userId);
    if (!user) return res.status(400).json({ error: 'User not found' });

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Current password is incorrect' });

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    FileStorage.updateUser(userId, {
      password: hashedNewPassword
    });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Error changing password' });
  }
});


// 5. Auth: Forgot Password (Request Reset Code)
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = FileStorage.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Store reset code in user data
    FileStorage.updateUser(user.id, {
      resetCode: resetCode,
      resetCodeExpiry: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 minutes
    });

    console.log('---------------------------------------------------');
    console.log(`PASSWORD RESET CODE FOR ${email}: ${resetCode}`);
    console.log('---------------------------------------------------');

    // Send reset code via email
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@nyoka-djehut.com',
      to: email,
      subject: 'Password Reset Code - Nyoka-Djehut',
      html: `
        <h2>Password Reset Request</h2>
        <p>Hello ${user.name},</p>
        <p>You requested to reset your password. Your reset code is:</p>
        <h1 style="font-size: 32px; letter-spacing: 5px; color: #2e7d32; text-align: center; padding: 20px; background: #f5f5f5; border-radius: 8px;">${resetCode}</h1>
        <p>This code will expire in 15 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('Email sending failed:', error.message);
      } else {
        console.log('Reset code email sent:', info.response);
      }
    });

    res.json({
      message: 'Reset code sent to your email. Check console if email fails.',
      userId: user.id
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Error processing password reset request' });
  }
});

// 6. Auth: Reset Password with Code
app.post('/api/reset-password', async (req, res) => {
  try {
    const { userId, code, newPassword } = req.body;

    if (!userId || !code || !newPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const user = FileStorage.findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if reset code matches
    if (user.resetCode !== code) {
      return res.status(400).json({ error: 'Invalid reset code' });
    }

    // Check if reset code has expired
    if (user.resetCodeExpiry && new Date(user.resetCodeExpiry) < new Date()) {
      return res.status(400).json({ error: 'Reset code has expired' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset code
    FileStorage.updateUser(userId, {
      password: hashedPassword,
      resetCode: undefined,
      resetCodeExpiry: undefined
    });

    console.log(`Password reset successful for user: ${user.email}`);

    res.json({ message: 'Password reset successfully. You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Error resetting password' });
  }
});

// 7. Admin: Get all users
app.get('/api/users', (req, res) => {
  try {
    const users = FileStorage.getUsers();
    // Exclude passwords from response for security
    const safeUsers = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      isPrimarySuperAdmin: u.isPrimarySuperAdmin,
      isVerified: u.isVerified,
      createdAt: u.createdAt
    }));
    res.json(safeUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Error fetching users' });
  }
});

// 7. Admin: Delete user
app.delete('/api/users/:userId', (req, res) => {
  try {
    const { userId } = req.params;

    // Prevent deleting SuperAdmin accounts
    const user = FileStorage.findUserById(userId);
    if (user && user.role === 'SuperAdmin') {
      return res.status(403).json({ error: 'Cannot delete SuperAdmin accounts' });
    }

    const users = FileStorage.getUsers();
    const filteredUsers = users.filter(u => u.id !== userId);

    if (users.length === filteredUsers.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    fs.writeFileSync(
      './users.json',
      JSON.stringify(filteredUsers, null, 2)
    );

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Error deleting user' });
  }
});

// 8. Admin: Update user
app.put('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    const user = FileStorage.findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If password is being updated, hash it
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    const updatedUser = FileStorage.updateUser(userId, updates);

    // Return safe user data (without password)
    const safeUser = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      isPrimarySuperAdmin: updatedUser.isPrimarySuperAdmin,
      isVerified: updatedUser.isVerified,
      createdAt: updatedUser.createdAt
    };

    res.json({ message: 'User updated successfully', user: safeUser });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Error updating user' });
  }
});

// 9. SuperAdmin: Manually Verify User Email
app.post('/api/admin/verify-user', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }

    const user = FileStorage.findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: 'User already verified' });
    }

    // Verify the user
    const updatedUser = FileStorage.updateUser(userId, {
      isVerified: true,
      verificationCode: undefined
    });

    // Create wallet if doesn't exist
    const wallets = JSON.parse(fs.readFileSync('./wallets.json', 'utf-8'));
    const existingWallet = wallets.find(w => w.userId === userId);

    if (!existingWallet) {
      const newWallet = {
        userId: userId,
        balance: 0,
        currency: 'SLL',
        createdAt: new Date().toISOString(),
        transactions: []
      };
      wallets.push(newWallet);
      fs.writeFileSync('./wallets.json', JSON.stringify(wallets, null, 2));
      console.log(`[WALLET] Created wallet for manually verified user ${userId}`);
    }

    res.json({
      message: 'User verified successfully by admin',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        isVerified: updatedUser.isVerified
      }
    });
  } catch (error) {
    console.error('Manual verification error:', error);
    res.status(500).json({ error: 'Error verifying user' });
  }
});

// ============================================
// BLOCKCHAIN ESCROW TRANSACTIONS
// ============================================

const blockchain = require('./blockchain_service');

// Helper to save transactions to file
function saveTransactions() {
  const transactions = blockchain.transactions.map(tx => ({
    ...tx,
    buyerName: FileStorage.findUserById(tx.buyerId)?.name,
    sellerName: FileStorage.findUserById(tx.sellerId)?.name
  }));
  fs.writeFileSync('./transactions.json', JSON.stringify(transactions, null, 2));
}

// 9. Create Escrow Transaction
app.post('/api/transactions/create', async (req, res) => {
  try {
    const { buyerId, sellerId, productId, productName, amount } = req.body;

    if (!buyerId || !sellerId || !productId || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create blockchain transaction
    const transaction = await blockchain.createEscrowTransaction(
      buyerId,
      sellerId,
      productId,
      amount
    );

    // Add product name to transaction
    transaction.productName = productName;

    // Save to file
    saveTransactions();

    res.status(201).json({
      message: 'Escrow transaction created successfully',
      transaction: {
        txHash: transaction.txHash,
        amount: transaction.amount,
        commission: transaction.commission,
        totalPaid: transaction.totalPaid,
        status: transaction.status,
        createdAt: transaction.createdAt
      }
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// 10. Confirm Receipt (Buyer confirms they received goods)
app.post('/api/transactions/:txHash/confirm', async (req, res) => {
  try {
    const { txHash } = req.params;
    const { buyerId } = req.body;

    const transaction = blockchain.getTransaction(txHash);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Verify buyer is the one confirming
    if (transaction.buyerId !== buyerId) {
      return res.status(403).json({ error: 'Only the buyer can confirm receipt' });
    }

    const confirmedTx = await blockchain.confirmReceipt(txHash);
    saveTransactions();

    res.json({
      message: 'Transaction confirmed! Funds released to seller.',
      transaction: confirmedTx
    });
  } catch (error) {
    console.error('Confirm transaction error:', error);
    res.status(400).json({ error: error.message || 'Failed to confirm transaction' });
  }
});

// 11. Dispute Transaction
app.post('/api/transactions/:txHash/dispute', async (req, res) => {
  try {
    const { txHash } = req.params;
    const { buyerId, reason } = req.body;

    const transaction = blockchain.getTransaction(txHash);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Verify buyer is the one disputing
    if (transaction.buyerId !== buyerId) {
      return res.status(403).json({ error: 'Only the buyer can dispute' });
    }

    const disputedTx = await blockchain.disputeTransaction(txHash, reason);
    saveTransactions();

    res.json({
      message: 'Transaction disputed. Admin will review.',
      transaction: disputedTx
    });
  } catch (error) {
    console.error('Dispute transaction error:', error);
    res.status(400).json({ error: error.message || 'Failed to dispute transaction' });
  }
});

// 11b. Cancel Transaction (Buyer cancels, gets refund minus 5%)
app.post('/api/transactions/:txHash/cancel', async (req, res) => {
  try {
    const { txHash } = req.params;
    const { buyerId } = req.body;

    const transaction = blockchain.getTransaction(txHash);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Verify buyer is the one cancelling
    if (transaction.buyerId !== buyerId) {
      return res.status(403).json({ error: 'Only the buyer can cancel' });
    }

    const cancelledTx = await blockchain.cancelTransaction(txHash);
    saveTransactions();

    res.json({
      message: `Transaction cancelled. Refund of ${cancelledTx.refundAmount} will be processed (5% commission kept by platform).`,
      transaction: cancelledTx
    });
  } catch (error) {
    console.error('Cancel transaction error:', error);
    res.status(400).json({ error: error.message || 'Failed to cancel transaction' });
  }
});

// 12. Refund Transaction (Admin only)
app.post('/api/transactions/:txHash/refund', async (req, res) => {
  try {
    const { txHash } = req.params;

    const refundedTx = await blockchain.refundBuyer(txHash);
    saveTransactions();

    res.json({
      message: 'Transaction refunded to buyer',
      transaction: refundedTx
    });
  } catch (error) {
    console.error('Refund transaction error:', error);
    res.status(400).json({ error: error.message || 'Failed to refund transaction' });
  }
});

// 13. Get Transaction Details
app.get('/api/transactions/:txHash', (req, res) => {
  try {
    const { txHash } = req.params;
    const transaction = blockchain.getTransaction(txHash);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Add user names
    const buyer = FileStorage.findUserById(transaction.buyerId);
    const seller = FileStorage.findUserById(transaction.sellerId);

    res.json({
      ...transaction,
      buyerName: buyer?.name,
      sellerName: seller?.name
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ error: 'Failed to get transaction' });
  }
});

// 14. Get User Transactions
app.get('/api/transactions/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const transactions = blockchain.getUserTransactions(userId);

    // Add user names
    const enrichedTransactions = transactions.map(tx => {
      const buyer = FileStorage.findUserById(tx.buyerId);
      const seller = FileStorage.findUserById(tx.sellerId);
      return {
        ...tx,
        buyerName: buyer?.name,
        sellerName: seller?.name
      };
    });

    res.json(enrichedTransactions);
  } catch (error) {
    console.error('Get user transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
});

// 15. Get Platform Commission Balance
app.get('/api/wallet/balance', (req, res) => {
  try {
    const balance = blockchain.getPlatformBalance();
    res.json({
      balance,
      address: blockchain.platformWallet.address
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: 'Failed to get balance' });
  }
});

// 15b. Get User Wallet
app.get('/api/wallet/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const wallets = JSON.parse(fs.readFileSync('./wallets.json', 'utf-8'));
    const wallet = wallets.find(w => w.userId === userId);

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    res.json(wallet);
  } catch (error) {
    console.error('Get wallet error:', error);
    res.status(500).json({ error: 'Failed to get wallet' });
  }
});

// 15c. Add Funds to Wallet (for testing/demo)
app.post('/api/wallet/add-funds', (req, res) => {
  try {
    const { userId, amount } = req.body;

    if (!userId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const wallets = JSON.parse(fs.readFileSync('./wallets.json', 'utf-8'));
    const wallet = wallets.find(w => w.userId === userId);

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    wallet.balance += amount;
    wallet.transactions.push({
      type: 'deposit',
      amount,
      description: 'Funds added',
      timestamp: new Date().toISOString()
    });

    fs.writeFileSync('./wallets.json', JSON.stringify(wallets, null, 2));

    console.log(`[WALLET] Added ${amount} to wallet for user ${userId}`);

    res.json({ message: 'Funds added successfully', wallet });
  } catch (error) {
    console.error('Add funds error:', error);
    res.status(500).json({ error: 'Failed to add funds' });
  }
});

// 16. Get All Pending Transactions (Admin)
app.get('/api/transactions/status/pending', (req, res) => {
  try {
    const transactions = blockchain.getPendingTransactions();
    res.json(transactions);
  } catch (error) {
    console.error('Get pending transactions error:', error);
    res.status(500).json({ error: 'Failed to get pending transactions' });
  }
});

// 17. Get All Disputed Transactions (Admin)
app.get('/api/transactions/status/disputed', (req, res) => {
  try {
    const transactions = blockchain.getDisputedTransactions();
    res.json(transactions);
  } catch (error) {
    console.error('Get disputed transactions error:', error);
    res.status(500).json({ error: 'Failed to get disputed transactions' });
  }
});

// ============================================
// FARMING MANAGEMENT (FARMERS ONLY)
// ============================================

// 18. Create Farm
app.post('/api/farms', (req, res) => {
  try {
    const { userId, farmName, location, size, sizeUnit, soilType, description } = req.body;

    const farms = JSON.parse(fs.readFileSync('./farms.json', 'utf-8'));
    const newFarm = {
      farmId: `farm_${Date.now()}`,
      userId,
      farmName,
      location,
      size,
      sizeUnit: sizeUnit || 'acres',
      soilType,
      description,
      createdAt: new Date().toISOString(),
      crops: []
    };

    farms.push(newFarm);
    fs.writeFileSync('./farms.json', JSON.stringify(farms, null, 2));

    res.status(201).json({ message: 'Farm created successfully', farm: newFarm });
  } catch (error) {
    console.error('Create farm error:', error);
    res.status(500).json({ error: 'Failed to create farm' });
  }
});

// 19. Get User's Farms
app.get('/api/farms/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const farms = JSON.parse(fs.readFileSync('./farms.json', 'utf-8'));
    const userFarms = farms.filter(f => f.userId === userId);

    res.json(userFarms);
  } catch (error) {
    console.error('Get farms error:', error);
    res.status(500).json({ error: 'Failed to get farms' });
  }
});

// 20. Update Farm
app.put('/api/farms/:farmId', (req, res) => {
  try {
    const { farmId } = req.params;
    const updates = req.body;

    const farms = JSON.parse(fs.readFileSync('./farms.json', 'utf-8'));
    const farmIndex = farms.findIndex(f => f.farmId === farmId);

    if (farmIndex === -1) {
      return res.status(404).json({ error: 'Farm not found' });
    }

    farms[farmIndex] = { ...farms[farmIndex], ...updates, updatedAt: new Date().toISOString() };
    fs.writeFileSync('./farms.json', JSON.stringify(farms, null, 2));

    res.json({ message: 'Farm updated successfully', farm: farms[farmIndex] });
  } catch (error) {
    console.error('Update farm error:', error);
    res.status(500).json({ error: 'Failed to update farm' });
  }
});

// 21. Delete Farm
app.delete('/api/farms/:farmId', (req, res) => {
  try {
    const { farmId } = req.params;

    const farms = JSON.parse(fs.readFileSync('./farms.json', 'utf-8'));
    const filteredFarms = farms.filter(f => f.farmId !== farmId);

    if (farms.length === filteredFarms.length) {
      return res.status(404).json({ error: 'Farm not found' });
    }

    fs.writeFileSync('./farms.json', JSON.stringify(filteredFarms, null, 2));

    res.json({ message: 'Farm deleted successfully' });
  } catch (error) {
    console.error('Delete farm error:', error);
    res.status(500).json({ error: 'Failed to delete farm' });
  }
});


// 4. AI Service Proxy (Status)
app.get('/api/ai-status', async (req, res) => {
  try {
    const response = await fetch('http://localhost:5001/');
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'AI Service unavailable' });
  }
});

// 5. AI Service Proxy (Analyze)
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    const axios = require('axios');
    const formData = new FormData();
    formData.append('image', fs.createReadStream(req.file.path));

    const response = await axios.post('http://localhost:5001/analyze', formData, {
      headers: {
        ...formData.getHeaders()
      }
    });

    const data = response.data;

    // Cleanup uploaded file
    fs.unlinkSync(req.file.path);

    res.json(data);
  } catch (error) {
    console.error('Analysis error:', error.message);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Error analyzing image' });
  }
});

// 6. AI Service Proxy (Chat)
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'No message provided' });

    const response = await fetch('http://localhost:5001/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Error communicating with AI Chatbot' });
  }
});

// ============================================
// TRADER FEATURES (TRADERS ONLY)
// ============================================

// 22. Get User Inventory
app.get('/api/inventory/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const inventory = JSON.parse(fs.readFileSync('./inventory.json', 'utf-8'));
    const userInventory = inventory.filter(i => i.userId === userId);
    res.json(userInventory);
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ error: 'Failed to get inventory' });
  }
});

// 23. Add Inventory Item
app.post('/api/inventory', (req, res) => {
  try {
    const { userId, productName, quantity, unit, price, lowStockThreshold } = req.body;

    const inventory = JSON.parse(fs.readFileSync('./inventory.json', 'utf-8'));
    const newItem = {
      itemId: `item_${Date.now()}`,
      userId,
      productName,
      quantity: parseFloat(quantity),
      unit: unit || 'kg',
      price: parseFloat(price),
      lowStockThreshold: parseFloat(lowStockThreshold) || 10,
      createdAt: new Date().toISOString()
    };

    inventory.push(newItem);
    fs.writeFileSync('./inventory.json', JSON.stringify(inventory, null, 2));

    res.status(201).json({ message: 'Item added to inventory', item: newItem });
  } catch (error) {
    console.error('Add inventory error:', error);
    res.status(500).json({ error: 'Failed to add inventory item' });
  }
});

// 24. Update Inventory Item
app.put('/api/inventory/:itemId', (req, res) => {
  try {
    const { itemId } = req.params;
    const updates = req.body;

    const inventory = JSON.parse(fs.readFileSync('./inventory.json', 'utf-8'));
    const itemIndex = inventory.findIndex(i => i.itemId === itemId);

    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found' });
    }

    inventory[itemIndex] = { ...inventory[itemIndex], ...updates, updatedAt: new Date().toISOString() };
    fs.writeFileSync('./inventory.json', JSON.stringify(inventory, null, 2));

    res.json({ message: 'Inventory updated successfully', item: inventory[itemIndex] });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ error: 'Failed to update inventory' });
  }
});

// 26. Get All Products
app.get('/api/products', (req, res) => {
  try {
    if (!fs.existsSync('./products.json')) {
      fs.writeFileSync('./products.json', '[]');
    }
    const products = JSON.parse(fs.readFileSync('./products.json', 'utf-8'));
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to get products' });
  }
});

// 27. Create Product
app.post('/api/products', upload.single('image'), (req, res) => {
  try {
    const { name, price, unit, category, stock, location, description, seller, sellerType } = req.body;

    // Handle image - save with proper extension and path
    let imageUrl = 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400'; // Default placeholder

    if (req.file) {
      // Rename file to have proper extension
      const fileExtension = req.file.originalname.split('.').pop() || 'jpg';
      const newFileName = `product_${Date.now()}.${fileExtension}`;
      const newPath = `uploads/${newFileName}`;

      // Rename the uploaded file
      fs.renameSync(req.file.path, newPath);

      // Set the image URL to be relative path
      imageUrl = `/uploads/${newFileName}`;
    }

    const products = JSON.parse(fs.readFileSync('./products.json', 'utf-8'));
    const newProduct = {
      id: Date.now(),
      name,
      price: parseFloat(price),
      unit,
      category,
      stock,
      location,
      description,
      seller,
      sellerType,
      image: imageUrl,
      createdAt: new Date().toISOString()
    };

    products.push(newProduct);
    fs.writeFileSync('./products.json', JSON.stringify(products, null, 2));

    res.status(201).json({ message: 'Product created successfully', product: newProduct });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log('Backend is ready!');
});
