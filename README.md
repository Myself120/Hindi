# WhatsApp Clone - Full-Featured Web Messenger

A complete WhatsApp clone with all major features including real-time messaging, voice/video calls, status updates, group chats, and much more!

## 🚀 Features

### ✅ Implemented Features

1. **User Authentication**
   - Sign up and login with email/password
   - JWT-based authentication
   - Secure password hashing

2. **Profile Management**
   - Update profile information
   - Upload profile picture
   - Custom about/status text
   - Privacy settings

3. **One-on-One Messaging**
   - Real-time text messaging
   - Message delivery status (sent, delivered, read)
   - Typing indicators
   - Online/offline status
   - Last seen timestamp

4. **Group Chats**
   - Create groups with custom names and avatars
   - Add/remove participants
   - Multiple admins
   - Group description
   - Admin-only settings

5. **Message Features**
   - Reply to messages
   - Forward messages
   - Delete messages (for me/for everyone)
   - Star messages
   - Message reactions with emojis
   - Message search

6. **Media Sharing**
   - Share images
   - Share videos
   - Share audio files
   - Share documents (PDF, DOC, etc.)
   - Voice messages

7. **Status/Stories**
   - Post image/video status
   - 24-hour auto-expiry
   - View tracking
   - Custom captions

8. **Voice & Video Calls**
   - WebRTC-based calling
   - Voice and video calls
   - Call history
   - Missed call notifications

9. **Chat Management**
   - Archive chats
   - Mute notifications
   - Pin important chats
   - Clear chat history
   - Disappearing messages

10. **Additional Features**
    - Contact management
    - Block/unblock users
    - Search users
    - Dark mode (default)
    - Responsive design
    - Real-time notifications

## 🛠️ Tech Stack

### Backend
- **Node.js** with **Express**
- **TypeScript** for type safety
- **MongoDB** with Mongoose
- **Socket.io** for real-time communication
- **JWT** for authentication
- **Multer** for file uploads
- **Bcrypt** for password hashing

### Frontend
- **Next.js 14** (React 18)
- **TypeScript**
- **Tailwind CSS** for styling
- **Socket.io-client** for real-time features
- **Zustand** for state management
- **Axios** for API calls
- **date-fns** for date formatting
- **Emoji Picker React** for emoji support
- **Simple Peer** for WebRTC calls

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (running locally or cloud instance)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd whatsapp-clone
```

2. **Install dependencies**
```bash
npm run install:all
```

3. **Setup environment variables**

Backend `.env` file (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/whatsapp-clone
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Frontend `.env.local` file (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Run the application**
```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or run separately
npm run dev:backend  # Backend on port 5000
npm run dev:frontend # Frontend on port 3000
```

## 📁 Project Structure

```
whatsapp-clone/
├── backend/
│   ├── src/
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Express middleware
│   │   ├── socket/        # Socket.io handlers
│   │   ├── types/         # TypeScript types
│   │   └── server.ts      # Main server file
│   ├── uploads/           # File uploads directory
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js app directory
│   │   ├── components/    # React components
│   │   ├── store/         # State management
│   │   ├── lib/           # Utilities and services
│   │   └── types/         # TypeScript types
│   └── package.json
│
└── package.json           # Root package.json
```

## 🎯 Usage

1. **Register a new account**
   - Navigate to http://localhost:3000
   - Click "Register" and create an account

2. **Login**
   - Use your credentials to login

3. **Start chatting**
   - Search for users
   - Start a new chat
   - Send messages, media, and more!

4. **Create groups**
   - Click the new chat button
   - Select "New Group"
   - Add participants and create

5. **Post status**
   - Navigate to Status tab
   - Upload image/video with optional caption

6. **Make calls**
   - Open a chat
   - Click the phone/video icon to start a call

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected API routes
- Input validation
- File type validation for uploads
- CORS configuration

## 🎨 UI/UX Features

- WhatsApp-inspired dark theme
- Smooth animations and transitions
- Responsive design for all devices
- Real-time updates without refresh
- Message status indicators
- Typing indicators
- Online/offline status
- Unread message counters

## 📱 Mobile Responsive

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## 🔄 Real-time Features

All powered by Socket.io:
- Instant message delivery
- Typing indicators
- Online/offline status
- Read receipts
- Call signaling

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/privacy` - Update privacy settings
- `GET /api/users/search` - Search users
- `POST /api/users/contacts/:userId` - Add contact
- `POST /api/users/block/:userId` - Block user

### Chats
- `GET /api/chats` - Get all chats
- `POST /api/chats/direct/:userId` - Create direct chat
- `POST /api/chats/group` - Create group chat
- `PUT /api/chats/:chatId` - Update chat
- `POST /api/chats/:chatId/archive` - Archive chat
- `POST /api/chats/:chatId/mute` - Mute chat

### Messages
- `GET /api/messages/:chatId` - Get messages
- `POST /api/messages` - Send message
- `DELETE /api/messages/:messageId` - Delete message
- `POST /api/messages/:messageId/star` - Star message
- `POST /api/messages/:messageId/reaction` - Add reaction

### Status
- `POST /api/status` - Create status
- `GET /api/status` - Get statuses
- `GET /api/status/my` - Get my statuses
- `POST /api/status/:statusId/view` - View status

### Calls
- `GET /api/calls` - Get call history
- `POST /api/calls` - Create call
- `PUT /api/calls/:callId` - Update call status

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Design inspired by WhatsApp Web
- Built with modern web technologies
- Socket.io for real-time features
- MongoDB for data persistence

## 🐛 Known Issues

- Video calls require HTTPS in production for WebRTC
- Large file uploads may need additional optimization
- Mobile browser notifications need service worker setup

## 🚀 Future Enhancements

- End-to-end encryption
- Push notifications
- Message backup/restore
- Multiple device support
- Desktop application (Electron)
- Voice messages with recording
- Location sharing
- Stickers and GIFs
- Chat export

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Made with ❤️ by [Your Name]
