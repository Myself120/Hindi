# WhatsApp Clone - Full-Featured Messenger

A comprehensive WhatsApp clone built with React, Node.js, Socket.io, and MongoDB. This application includes all the major features found in WhatsApp, including real-time messaging, file sharing, group chats, status updates, voice/video calls, and much more.

## 🚀 Features

### ✅ Completed Features
- **User Authentication** - Signup, login with JWT tokens
- **Real-time Messaging** - Instant messaging with Socket.io
- **Chat Interface** - Modern WhatsApp-like UI with Material-UI
- **Contact Management** - Add and manage contacts
- **Group Chats** - Create and manage group conversations
- **Message Features** - Send, receive, edit, delete, forward, and star messages
- **File Sharing** - Share images, videos, documents, and audio files
- **Message Status** - Delivery and read receipts
- **Typing Indicators** - Real-time typing status
- **Online Status** - See when contacts are online/offline
- **Search Functionality** - Search users and messages
- **Responsive Design** - Works on desktop and mobile devices

### 🚧 Features in Development
- **Voice Messages** - Record and send voice messages
- **Status/Stories** - WhatsApp-style status updates
- **Video/Voice Calls** - WebRTC-based calling
- **Push Notifications** - Browser notifications
- **Dark/Light Theme** - Theme switching
- **Message Reactions** - React to messages with emojis
- **Chat Backup** - Export and backup conversations
- **End-to-End Encryption** - Secure messaging simulation

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time communication
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **Material-UI** - Component library
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client
- **React Router** - Navigation
- **React Hot Toast** - Notifications
- **Date-fns** - Date formatting

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd whatsapp-clone
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Setup
Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/whatsapp-clone
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
NODE_ENV=development
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For local MongoDB
mongod

# Or use MongoDB Atlas (cloud) by updating the MONGODB_URI
```

### 5. Run the Application
```bash
# From the root directory, run both server and client
npm run dev

# Or run them separately:
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
cd client
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 🏗️ Project Structure

```
whatsapp-clone/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Chat/       # Chat-related components
│   │   │   ├── Sidebar/    # Sidebar components
│   │   │   ├── Profile/    # Profile components
│   │   │   ├── Settings/   # Settings components
│   │   │   ├── Status/     # Status components
│   │   │   └── Call/       # Call components
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── styles/         # CSS styles
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/             # MongoDB models
│   ├── routes/             # Express routes
│   ├── middleware/         # Custom middleware
│   ├── socket/             # Socket.io handlers
│   ├── utils/              # Utility functions
│   ├── uploads/            # File uploads directory
│   └── package.json
└── package.json           # Root package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/search` - Search users
- `GET /api/users/contacts` - Get user contacts
- `POST /api/users/contacts` - Add contact
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/settings` - Update settings

### Chats
- `GET /api/chats` - Get all chats
- `POST /api/chats` - Create one-on-one chat
- `POST /api/chats/group` - Create group chat
- `PUT /api/chats/:id/rename` - Rename group
- `PUT /api/chats/:id/add` - Add user to group
- `PUT /api/chats/:id/remove` - Remove user from group

### Messages
- `GET /api/messages/:chatId` - Get chat messages
- `POST /api/messages` - Send message
- `PUT /api/messages/:id/react` - React to message
- `PUT /api/messages/:id/read` - Mark as read
- `PUT /api/messages/:id/edit` - Edit message
- `DELETE /api/messages/:id` - Delete message
- `POST /api/messages/:id/forward` - Forward message

### File Upload
- `POST /api/upload/single` - Upload single file
- `POST /api/upload/multiple` - Upload multiple files
- `POST /api/upload/avatar` - Upload avatar

### Status
- `GET /api/status` - Get status updates
- `POST /api/status` - Create status
- `PUT /api/status/:id/view` - View status
- `DELETE /api/status/:id` - Delete status

## 🔌 Socket Events

### Client to Server
- `join-chat` - Join chat room
- `leave-chat` - Leave chat room
- `send-message` - Send message
- `typing` - Typing indicator
- `react-message` - React to message
- `mark-read` - Mark message as read
- `call-user` - Initiate call
- `answer-call` - Answer call
- `end-call` - End call

### Server to Client
- `new-message` - New message received
- `user-online` - User came online
- `user-offline` - User went offline
- `user-typing` - User typing
- `message-reaction` - Message reaction update
- `message-read` - Message read receipt
- `incoming-call` - Incoming call
- `call-answered` - Call answered
- `call-ended` - Call ended

## 🎨 UI Components

The application uses Material-UI components with a custom WhatsApp-inspired theme:

- **Colors**: WhatsApp green (#075e54, #25d366)
- **Typography**: Roboto font family
- **Layout**: Responsive design with sidebar and main content area
- **Icons**: Material-UI icons
- **Animations**: Smooth transitions and hover effects

## 📱 Features Overview

### Messaging
- Send and receive text messages in real-time
- File sharing (images, videos, documents, audio)
- Message status indicators (sent, delivered, read)
- Message reactions with emojis
- Reply to messages
- Forward messages to multiple chats
- Edit and delete messages
- Star important messages

### Chats
- One-on-one conversations
- Group chats with admin controls
- Chat search and filtering
- Pin important chats
- Archive chats
- Mute notifications

### User Management
- User registration and authentication
- Profile management (name, avatar, about)
- Contact management
- Online/offline status
- Last seen timestamps

### Real-time Features
- Instant message delivery
- Typing indicators
- Online status updates
- Push notifications (planned)

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet.js security headers
- File upload restrictions

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/DigitalOcean)
1. Set up environment variables
2. Configure MongoDB connection
3. Set up file storage (Cloudinary recommended)
4. Deploy with `npm start`

### Frontend Deployment (Netlify/Vercel)
1. Build the React app: `npm run build`
2. Deploy the `build` folder
3. Configure environment variables
4. Set up redirects for React Router

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- WhatsApp for the design inspiration
- Material-UI for the component library
- Socket.io for real-time communication
- MongoDB for the database solution

## 📞 Support

If you have any questions or need help with setup, please open an issue or contact the development team.

---

**Note**: This is a clone for educational purposes. WhatsApp is a trademark of Meta Platforms, Inc.