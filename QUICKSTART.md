# 🚀 Quick Start Guide

Get your WhatsApp clone up and running in 5 minutes!

## Prerequisites
- Node.js (v14+)
- MongoDB (local or cloud)

## Installation

### Option 1: Automatic Installation
```bash
# Clone the repository
git clone <repository-url>
cd whatsapp-clone

# Run the installation script
./install.sh

# Update server/.env with your MongoDB URI
# Start the application
npm run dev
```

### Option 2: Manual Installation
```bash
# Clone and install
git clone <repository-url>
cd whatsapp-clone
npm install
cd server && npm install
cd ../client && npm install

# Set up environment
cp server/.env.example server/.env
# Edit server/.env with your settings

# Start the app
npm run dev
```

## First Time Setup

1. **Start MongoDB** (if using local installation)
   ```bash
   mongod
   ```

2. **Update Environment Variables** in `server/.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/whatsapp-clone
   JWT_SECRET=your-secret-key-here
   ```

3. **Start the Application**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and go to `http://localhost:3000`

5. **Create an account** and start chatting!

## Test the Features

### Basic Flow
1. Register a new account
2. Search for other users (you'll need multiple accounts to test)
3. Start a conversation
4. Send messages, images, and files
5. Create group chats
6. Try voice/video calls (when implemented)

### Demo Accounts
For testing, you can create multiple accounts with different email addresses:
- user1@example.com
- user2@example.com
- user3@example.com

## Troubleshooting

### Common Issues

**MongoDB Connection Error**
```bash
# Make sure MongoDB is running
mongod

# Or use MongoDB Atlas cloud URI
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/whatsapp-clone
```

**Port Already in Use**
```bash
# Change ports in package.json or .env
# Server: PORT=5001
# Client: Update proxy in client/package.json
```

**File Upload Issues**
```bash
# Make sure uploads directory exists
mkdir -p server/uploads

# Check file permissions
chmod 755 server/uploads
```

## Development Mode

### Server Only
```bash
cd server
npm run dev
```

### Client Only
```bash
cd client
npm start
```

### Both (Recommended)
```bash
npm run dev
```

## Production Build

```bash
# Build client
cd client
npm run build

# Start server in production
cd ../server
NODE_ENV=production npm start
```

## Features to Test

✅ **Working Features**
- User registration/login
- Real-time messaging
- File sharing (images, videos, documents)
- Group chats
- Contact management
- Message reactions
- Online/offline status
- Typing indicators

🚧 **In Development**
- Voice messages
- Video/voice calls
- Status/stories
- Push notifications
- Dark theme

## Need Help?

- Check the full [README.md](README.md) for detailed documentation
- Open an issue on GitHub
- Check the console for error messages

## Quick Commands

```bash
# Install everything
npm run install-all

# Start development
npm run dev

# Start server only
npm run server

# Start client only
npm run client

# Build for production
cd client && npm run build
```

Happy coding! 🎉