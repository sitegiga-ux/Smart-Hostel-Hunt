# SmartHostelHunt Backend API

## Overview
A comprehensive Node.js/Express backend for the SmartHostelHunt hostel booking and management platform. Built with MongoDB for data persistence and JWT for authentication.

## Features
- User authentication & role-based access control (Student, Owner, Admin)
- Hostel management and listing
- Room management
- Booking system
- Payment processing with proof uploads
- Student rent tracking & records
- Hostel reviews and ratings
- AI-powered chatbot and recommendations (placeholder)

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js (v5.2.1)
- **Database**: MongoDB + Mongoose (v9.0.2)
- **Authentication**: JWT + bcryptjs
- **Middleware**: CORS, Morgan logging

## Installation

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Setup Steps

```bash
# 1. Clone the repository
cd server

# 2. Install dependencies
npm install

# 3. Create .env file (use .env.example as template)
cp .env.example .env

# 4. Configure environment variables in .env
MONGO_URI=mongodb://localhost:27017/smarthostellhunt
JWT_SECRET=your_super_secret_key_here
PORT=5000
NODE_ENV=development

# 5. Run the server
npm start        # Production
npm run server   # Development with nodemon
npm run dev      # Development (alternate)
```

## Project Structure

```
server/
├── config/
│   └── db.js                    # MongoDB connection
├── controllers/
│   ├── authController.js        # Auth logic
│   ├── userController.js        # User profile management
│   ├── hostelController.js      # Hostel CRUD
│   ├── roomController.js        # Room management
│   ├── bookingController.js     # Booking logic
│   ├── paymentController.js     # Payment processing
│   ├── reviewController.js      # Reviews & ratings
│   ├── studentRecordController.js # Rent tracking
│   └── aiController.js          # AI features (placeholder)
├── middleware/
│   ├── auth.js                  # JWT verification & role authorization
│   └── upload.js                # Image upload middleware
├── models/
│   ├── User.js
│   ├── Hostel.js
│   ├── Room.js
│   ├── Booking.js
│   ├── Payment.js
│   ├── Review.js
│   └── StudentRecord.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── hostelRoutes.js
│   ├── roomRoutes.js
│   ├── bookingRoutes.js
│   ├── paymentRoutes.js
│   ├── reviewRoutes.js
│   ├── studentRecordRoutes.js
│   └── aiRoutes.js
├── utils/
│   ├── jwtHelper.js            # Token generation
│   └── openai.js               # OpenAI API wrapper
├── .env                        # Environment variables
├── .env.example                # Environment template
├── server.js                   # Entry point
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### User Profile
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Change password

### Hostels
- `GET /api/hostels` - Get all approved hostels (public)
- `GET /api/hostels/:id` - Get hostel details (public)
- `POST /api/hostels` - Create hostel (owner only)
- `GET /api/hostels/my` - Get owner's hostels
- `PUT /api/hostels/:id` - Update hostel (owner only)
- `DELETE /api/hostels/:id` - Delete hostel (owner only)
- `PUT /api/hostels/:id/approve` - Approve hostel (admin only)

### Rooms
- `GET /api/rooms/hostel/:hostelId` - Get rooms for hostel
- `GET /api/rooms/:roomId` - Get room details
- `POST /api/rooms` - Create room (owner only)
- `PUT /api/rooms/:roomId` - Update room (owner only)
- `DELETE /api/rooms/:roomId` - Delete room (owner only)

### Bookings
- `POST /api/bookings` - Create booking (student only)
- `GET /api/bookings/me` - Get student's bookings
- `GET /api/bookings/owner` - Get owner's bookings
- `PUT /api/bookings/:bookingId/status` - Update booking status (owner only)

### Payments
- `POST /api/payments` - Submit payment proof (student only)
- `GET /api/payments/:bookingId` - Get payment details
- `GET /api/payments/owner` - Get owner's payments
- `PUT /api/payments/:paymentId/status` - Confirm/reject payment (owner only)

### Reviews
- `GET /api/reviews/hostel/:hostelId` - Get hostel reviews (public)
- `POST /api/reviews` - Create review (student only)
- `GET /api/reviews/my` - Get student's reviews
- `PUT /api/reviews/:reviewId` - Update review (student only)
- `DELETE /api/reviews/:reviewId` - Delete review (admin only)

### Student Records
- `POST /api/student-records` - Create record (student only)
- `GET /api/student-records/my` - Get student's records
- `GET /api/student-records/:recordId` - Get record details
- `PUT /api/student-records/:recordId/checkout` - Check out
- `PUT /api/student-records/:recordId/rent-status` - Update rent status
- `GET /api/student-records/owner` - Get owner's student records

### AI Features
- `POST /api/ai/chat` - Chatbot endpoint
- `POST /api/ai/recommendations` - Get hostel recommendations
- `POST /api/ai/search` - AI-powered search

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

Tokens are obtained from `/api/auth/login` and are valid for 30 days.

## User Roles

1. **Student** - Can book hostels, submit payments, write reviews, track rent
2. **Owner** - Can create/manage hostels and rooms, approve bookings, confirm payments
3. **Admin** - Can approve hostels, manage all users, moderate reviews

## Data Models

### User
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (hashed, required),
  phone: String (required),
  role: String (enum: ['student', 'owner', 'admin']),
  gender: String (enum: ['male', 'female', 'other']),
  university: String (for students),
  isVerified: Boolean
}
```

### Hostel
```javascript
{
  owner: ObjectId (ref: User),
  name: String,
  city: String,
  address: String,
  minRent: Number,
  maxRent: Number,
  genderPolicy: String (enum: ['male', 'female', 'both']),
  facilities: [String],
  status: String (enum: ['pending', 'approved', 'rejected']),
  isActive: Boolean
}
```

### Booking
```javascript
{
  student: ObjectId (ref: User),
  owner: ObjectId (ref: User),
  hostel: ObjectId (ref: Hostel),
  roomType: String (enum: ['private', 'shared']),
  checkInDate: Date,
  durationMonths: Number,
  status: String (enum: ['pending', 'approved', 'rejected', 'cancelled']),
  paymentStatus: String (enum: ['pending', 'paid', 'rejected'])
}
```

### Payment
```javascript
{
  booking: ObjectId (ref: Booking),
  paymentMethod: String (enum: ['jazzcash', 'easypaisa', 'bank']),
  paymentProofUrl: String,
  amount: Number,
  status: String (enum: ['pending', 'confirmed', 'rejected'])
}
```

## Error Handling

All errors follow a standard format:

```json
{
  "success": false,
  "message": "Error description"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `500` - Server error

## Development

### Running Tests
```bash
# TODO: Add test suite
npm test
```

### Code Quality
```bash
# Lint code (if eslint configured)
npm run lint
```

## Future Enhancements
- [ ] OpenAI integration for chatbot and recommendations
- [ ] Cloudinary integration for image uploads
- [ ] SMS notifications
- [ ] Email verification
- [ ] Advanced search with filters
- [ ] Payment gateway integration (JazzCash, EasyPaisa)
- [ ] Admin dashboard API
- [ ] Pagination and sorting optimizations

## Security Considerations
- Passwords are hashed using bcryptjs (10 salt rounds)
- JWT tokens expire after 30 days
- Environment variables should never be committed
- CORS is configured to allow specified origins
- Input validation on all endpoints
- Role-based access control on sensitive routes

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check MONGO_URI in .env is correct
- For Atlas: ensure IP whitelist includes your address

### JWT Errors
- Ensure JWT_SECRET is set in .env
- Verify token format: `Bearer <token>`
- Check token expiration

### CORS Issues
- Update CORS settings in server.js if needed
- Ensure client URL is whitelisted

## License
ISC

## Support
For issues or questions, contact the development team.
