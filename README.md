# Convo

Convo is a full-stack real-time chat application built using the MERN stack. It supports user authentication, OTP verification, real-time messaging, and socket-based communication with a clean and responsive frontend.

## Features

* User authentication and authorization
* OTP email verification
* Real-time messaging using Socket.IO
* JWT-based authentication
* Protected routes and middleware
* Persistent chat conversations
* Responsive frontend UI
* State management for authentication and sockets

## Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* Zustand

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* Socket.IO
* JWT Authentication

## Project Structure

```bash
Convo/
│
├── backend/
│   ├── DB/
│   ├── Models/
│   ├── middleware/
│   ├── route/
│   ├── routeControllers/
│   ├── services/
│   ├── socket/
│   └── utils/
│
├── frontend/
│   ├── Home/
│   ├── src/
│   ├── utils/
│   └── assets/
│
├── package.json
└── .gitignore
```

## Installation

### Clone the repository

```bash
git clone https://github.com/Prateekfrfr/Convo.git
cd Convo
```

### Install dependencies

#### Backend

```bash
cd backend
npm install
```

#### Frontend

```bash
cd ../frontend
npm install
```

## Environment Variables

Create a `.env` file inside the `backend` directory and add the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

## Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

### Start Frontend

```bash
cd frontend
npm run dev
```

## Future Improvements

* Typing indicators
* Group chats
* File and image sharing
* Message reactions
* Online/offline user status
* Chat notifications

## Author

Prateek Jha

## License

This project is licensed under the MIT License.
