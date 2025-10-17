# WhatsApp Clone - Full Featured Messenger

A comprehensive WhatsApp clone built with React, TypeScript, Node.js, Express, MongoDB, and Socket.io. This application replicates all the core features of WhatsApp including real-time messaging, file sharing, voice messages, status updates, and more.

## 🚀 Features

### ✅ Implemented Features

- **Authentication System**
  - User registration and login
  - JWT-based authentication
  - Secure password hashing

- **Real-time Messaging**
  - Instant message delivery
  - Typing indicators
  - Message status (sending, sent, delivered, read)
  - Online/offline status

- **Chat Interface**
  - Modern WhatsApp-like UI
  - Message bubbles with timestamps
  - Support for text, images, videos, audio, documents
  - Voice message recording and playback
  - File upload with drag & drop

- **Contact Management**
  - Contact list with search
  - Add new contacts
  - Contact status and last seen

- **Status/Stories**
  - Status updates interface
  - View contact statuses
  - Status expiration handling

- **Settings & Profile**
  - Profile management
  - Notification settings
  - Theme customization
  - Privacy controls

- **Responsive Design**
  - Mobile-first approach
  - Desktop and mobile optimized
  - Dark theme by default

### 🔄 Planned Features

- Group chat functionality
- Video/voice calling
- Message search and filtering
- Message reactions and replies
- Advanced group management

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Zustand** - State management
- **Socket.io Client** - Real-time communication
- **React Icons** - Icon library
- **Emoji Picker React** - Emoji support
- **React Dropzone** - File uploads
- **Framer Motion** - Animations
- **Date-fns** - Date utilities

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd whatsapp-clone
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
REACT_APP_SOCKET_URL=http://localhost:5000
JWT_SECRET=your-super-secret-jwt-key
MONGODB_URI=mongodb://localhost:27017/whatsapp-clone
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
net start MongoDB
```

### 5. Run the Application
```bash
# Start both frontend and backend
npm run dev

# Or start them separately:
# Backend (Terminal 1)
npm run server

# Frontend (Terminal 2)
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 🏗️ Project Structure

```
whatsapp-clone/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── Auth.css
│   │   ├── MainApp/
│   │   │   ├── MainApp.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── ChatArea.tsx
│   │   │   ├── ChatList.tsx
│   │   │   ├── ContactList.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── EmojiPicker.tsx
│   │   │   ├── VoiceRecorder.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── StatusList.tsx
│   │   │   ├── Settings.tsx
│   │   │   └── *.css
│   │   └── UI/
│   │       ├── LoadingSpinner.tsx
│   │       └── LoadingSpinner.css
│   ├── store/
│   │   ├── authStore.ts
│   │   └── chatStore.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── index.tsx
│   └── index.css
├── server/
│   └── index.js
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Configuration

### Database Configuration
The application uses MongoDB with the following collections:
- `users` - User accounts and profiles
- `chats` - Chat rooms and group information
- `messages` - All messages and media
- `contacts` - User contact lists

### Socket.io Events
- `joinChat` - Join a chat room
- `leaveChat` - Leave a chat room
- `sendMessage` - Send a new message
- `typing` - Typing indicator
- `userOnline` - User comes online
- `userOffline` - User goes offline

## 🎨 Customization

### Themes
The application supports theme customization through CSS variables. You can modify the color scheme by updating the CSS variables in `src/index.css`.

### File Upload
File uploads are configured to accept:
- Images: PNG, JPG, JPEG, GIF, WebP
- Videos: MP4, AVI, MOV, WMV, WebM
- Audio: MP3, WAV, OGG, M4A
- Documents: PDF, DOC, DOCX, TXT, ZIP, RAR

Maximum file size: 100MB

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `build` folder to your hosting service
3. Set environment variables for production

### Backend Deployment (Heroku/Railway)
1. Set up MongoDB Atlas for production database
2. Configure environment variables
3. Deploy the `server` folder

### Environment Variables for Production
```env
REACT_APP_SOCKET_URL=https://your-backend-url.com
JWT_SECRET=your-production-secret
MONGODB_URI=your-mongodb-atlas-uri
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- WhatsApp for the UI/UX inspiration
- React and TypeScript communities
- Socket.io for real-time functionality
- All open-source libraries used in this project

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the existing issues on GitHub
2. Create a new issue with detailed information
3. Contact the development team

---

**Note**: This is a clone project for educational purposes. All rights to the original WhatsApp design and functionality belong to Meta Platforms, Inc.