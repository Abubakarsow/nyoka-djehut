# MongoDB Atlas Setup Guide

Since MongoDB is not installed locally, you can use MongoDB Atlas (free cloud database):

## Quick Setup (5 minutes)

1. **Create Account**: Go to https://www.mongodb.com/cloud/atlas/register
2. **Create Free Cluster**:
   - Choose "Free" tier (M0)
   - Select a cloud provider and region close to you
   - Click "Create Cluster"
3. **Create Database User**:
   - Go to "Database Access"
   - Click "Add New Database User"
   - Username: `nyoka_user`
   - Password: Create a strong password (save it!)
   - Database User Privileges: "Read and write to any database"
4. **Whitelist IP**:
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
5. **Get Connection String**:
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
6. **Update .env file** in `backend` folder:
   ```
   MONGODB_URI=mongodb+srv://nyoka_user:<password>@cluster0.xxxxx.mongodb.net/nyoka_djehut?retryWrites=true&w=majority
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   PORT=5000
   ```
7. **Restart backend**: `npm start`

## Alternative: Install MongoDB Locally

If you prefer local installation:
- Download: https://www.mongodb.com/try/download/community
- Install and start the MongoDB service
- Use connection string: `mongodb://localhost:27017/nyoka_djehut`
