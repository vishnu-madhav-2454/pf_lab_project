# Library Management System - MERN Stack

A full-stack library management system built with MongoDB, Express.js, React, and Node.js (MERN), containerized with Docker.

## Features

- 📚 **Book Management**: Add, edit, delete, and view books
- 👥 **Member Management**: Manage library members with different membership types
- 🔄 **Transaction Tracking**: Track book borrowing and returns
- 💰 **Fine Calculation**: Automatic fine calculation for overdue books
- 📊 **Dashboard**: View library statistics at a glance
- 🐳 **Docker Support**: Easy deployment with Docker Compose

## Tech Stack

- **Frontend**: React.js with React Router
- **Backend**: Node.js with Express.js
- **Database**: MongoDB
- **Containerization**: Docker & Docker Compose

## Project Structure

```
doker_project/
├── backend/
│   ├── models/
│   │   ├── Book.js
│   │   ├── Member.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── books.js
│   │   ├── members.js
│   │   └── transactions.js
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.js
│   │   │   ├── Books.js
│   │   │   ├── Members.js
│   │   │   └── Transactions.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)
- Git (optional, for cloning)

## Installation & Setup

### Using Docker (Recommended)

1. **Clone or navigate to the project directory**

2. **Build and start all services**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017

4. **Stop the services**
   ```bash
   docker-compose down
   ```

### Manual Setup (Without Docker)

#### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/library_db
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   ```

4. Make sure MongoDB is running on your system

5. Start the backend:
   ```bash
   npm start
   ```

#### Frontend Setup

1. Open a new terminal and navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend:
   ```bash
   npm start
   ```

4. Access the application at http://localhost:3000

## API Endpoints

### Books
- `GET /api/books` - Get all books
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create new book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book

### Members
- `GET /api/members` - Get all members
- `GET /api/members/:id` - Get single member
- `POST /api/members` - Create new member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:id` - Get single transaction
- `POST /api/transactions/borrow` - Borrow a book
- `PUT /api/transactions/:id/return` - Return a book
- `GET /api/transactions/member/:memberId` - Get member's transactions

### Health Check
- `GET /api/health` - Check API status

## Usage

### Adding a Book
1. Navigate to "Books" page
2. Click "Add New Book"
3. Fill in the book details
4. Click "Add Book"

### Registering a Member
1. Navigate to "Members" page
2. Click "Add New Member"
3. Fill in member information
4. Choose membership type (Basic/Premium/Student)
5. Click "Add Member"

### Borrowing a Book
1. Navigate to "Transactions" page
2. Click "Borrow Book"
3. Select a book and member
4. Set due date (default: 14 days)
5. Click "Borrow Book"

### Returning a Book
1. Navigate to "Transactions" page
2. Find the transaction with "Borrowed" status
3. Click "Return" button
4. Fines will be calculated automatically if overdue

## Docker Commands

```bash
# Build and start containers
docker-compose up --build

# Start containers (without rebuild)
docker-compose up

# Start in detached mode (background)
docker-compose up -d

# Stop containers
docker-compose down

# Stop and remove volumes (clears database)
docker-compose down -v

# View logs
docker-compose logs

# View logs for specific service
docker-compose logs backend

# Rebuild specific service
docker-compose build backend
```

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://mongo:27017/library_db
JWT_SECRET=your_jwt_secret_key_change_this_in_production
NODE_ENV=production
```

### Frontend (Optional)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Features Details

### Book Categories
- Fiction
- Non-Fiction
- Science
- Technology
- History
- Biography
- Other

### Membership Types
- **Basic**: Standard membership
- **Premium**: Enhanced benefits
- **Student**: Special student pricing

### Fine System
- $2 per day for overdue books
- Automatic calculation on return
- Visible in transaction history

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB container is running: `docker-compose ps`
- Check MongoDB logs: `docker-compose logs mongo`

### Port Already in Use
- Change ports in `docker-compose.yml` if needed
- Frontend: Change `3000:80` to `3001:80`
- Backend: Change `5000:5000` to `5001:5000`

### Frontend Can't Connect to Backend
- Verify backend is running: `docker-compose ps`
- Check CORS settings in backend
- Ensure nginx.conf proxy settings are correct

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is open source and available under the MIT License.

## Author

Created as a demonstration of MERN stack with Docker integration.

## Future Enhancements

- [ ] User authentication and authorization
- [ ] Email notifications for due dates
- [ ] Advanced search and filtering
- [ ] Book reservation system
- [ ] Report generation
- [ ] Payment integration for fines
- [ ] Mobile responsive improvements
- [ ] Book cover images
