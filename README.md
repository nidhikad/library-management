# Library Management System

A full-stack library management application built with Node.js, Express, MongoDB, and React.

## Features

- 📚 **Book Management**: Add, edit, delete, and search books
- 👥 **Member Management**: Manage library members with contact information
- 📖 **Loan Management**: Track book loans, returns, and calculate fines
- 🔍 **Search Functionality**: Search books and members quickly
- 💰 **Fine Calculation**: Automatic fine calculation for overdue books
- 🎨 **Modern UI**: Beautiful and responsive user interface

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- RESTful API

### Frontend
- React
- Axios for API calls
- Modern CSS with responsive design

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd lib
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

   Or use the convenience script:
   ```bash
   npm run install-all
   ```

4. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Update `MONGODB_URI` with your MongoDB connection string
   - Default: `mongodb://localhost:27017/library-management`

## Running the Application

### Development Mode

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Start the backend server**
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`

3. **Start the frontend** (in a new terminal)
   ```bash
   npm run client
   ```
   Frontend will run on `http://localhost:3000`

### Production Mode

1. **Build the React app**
   ```bash
   npm run build
   ```

2. **Start the server**
   ```bash
   npm start
   ```

## API Endpoints

### Books
- `GET /api/books` - Get all books
- `GET /api/books/:id` - Get a single book
- `POST /api/books` - Create a new book
- `PUT /api/books/:id` - Update a book
- `DELETE /api/books/:id` - Delete a book
- `GET /api/books/search/:query` - Search books

### Members
- `GET /api/members` - Get all members
- `GET /api/members/:id` - Get a single member
- `POST /api/members` - Create a new member
- `PUT /api/members/:id` - Update a member
- `DELETE /api/members/:id` - Delete a member
- `GET /api/members/search/:query` - Search members

### Loans
- `GET /api/loans` - Get all loans
- `GET /api/loans/:id` - Get a single loan
- `POST /api/loans` - Create a new loan
- `PUT /api/loans/:id/return` - Return a book
- `GET /api/loans/member/:memberId` - Get loans by member
- `GET /api/loans/status/active` - Get active loans
- `GET /api/loans/status/overdue` - Get overdue loans

## Project Structure

```
lib/
├── server.js              # Main server file
├── models/                # MongoDB models
│   ├── Book.js
│   ├── Member.js
│   └── Loan.js
├── routes/                # API routes
│   ├── books.js
│   ├── members.js
│   └── loans.js
├── client/                # React frontend
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── package.json
├── .env.example
└── README.md
```

## Usage

1. **Add Books**: Navigate to the Books tab and click "Add Book"
2. **Add Members**: Navigate to the Members tab and click "Add Member"
3. **Create Loans**: Navigate to the Loans tab and click "Add Loan"
4. **Return Books**: Click the "Return" button on active loans
5. **Search**: Use the search bar to find books or members quickly

## Features in Detail

### Book Management
- Track multiple copies of the same book
- Monitor available vs. total copies
- Search by title, author, ISBN, or genre

### Member Management
- Store member contact information
- Track membership status (active/inactive)
- View membership date

### Loan Management
- Automatic due date calculation (default: 14 days)
- Fine calculation for overdue books ($1 per day)
- Status tracking (active, returned, overdue)
- Automatic copy availability updates

## MongoDB Setup

### Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service: `mongod`
3. Use connection string: `mongodb://localhost:27017/library-management`

### MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env` file

## Troubleshooting

- **Connection Error**: Make sure MongoDB is running
- **Port Already in Use**: Change PORT in `.env` file
- **CORS Issues**: Check that the proxy is set correctly in `client/package.json`

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!

