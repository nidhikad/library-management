# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client && npm install && cd ..
```

Or use the convenience script:
```bash
npm run install-all
```

### Step 2: Set Up MongoDB

**Option A: Local MongoDB**
- Make sure MongoDB is installed and running
- Default connection: `mongodb://localhost:27017/library-management`

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at https://www.mongodb.com/cloud/atlas
- Get your connection string
- Create a `.env` file in the root directory:
  ```
  PORT=5000
  MONGODB_URI=your_mongodb_atlas_connection_string
  NODE_ENV=development
  ```

### Step 3: Run the Application

**Terminal 1 - Start Backend:**
```bash
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
npm run client
```

That's it! 🎉

- Backend API: http://localhost:5000
- Frontend App: http://localhost:3000

## 📝 First Steps

1. **Add a Book**: Go to Books tab → Click "Add Book"
2. **Add a Member**: Go to Members tab → Click "Add Member"
3. **Create a Loan**: Go to Loans tab → Click "Add Loan"

Enjoy managing your library! 📚

