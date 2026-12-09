## Chatify 

Sociafy is a full-stack social media platform built with the MERN stack, enabling users to create and interact with content through posts, comments, likes, real-time messaging, and notifications.

## Features

* Authentication & Authorization
* User Profile Management
* Post Creation and Image Upload
* Like and Comment System
* Bookmark Posts
* Suggested Users
* Real-Time Messaging
* Real-Time Notifications
* Responsive User Interface

### Technology Stack

**Frontend:** React.js, Redux Toolkit, Tailwind CSS, Shadcn UI, Axios

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Services:** Socket.IO, JWT Authentication, Cloudinary

## Project Structure

```bash
Chatify/
├── frontend/
│   ├── src/
│   ├── components/
│   ├── redux/
│   ├── hooks/
│   └── utils/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
│
└── README.md
```

## Getting Started

Clone the repository:

```bash
git clone <repository-url>
cd Chatify
```

Install dependencies:

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

Configure the required environment variables and start the frontend and backend servers.

## Project Screenshots & Features

<br>

### 🔐 User Authentication – Login & Registration

<br><br>

<img width="1600" height="813" alt="image" src="https://github.com/user-attachments/assets/5b6916ec-317b-40b4-8a7b-02feca5e8ec5" />

<br><br>

Secure user login and account registration with email and password.

<br><br>

<img width="1600" height="822" alt="image" src="https://github.com/user-attachments/assets/0b329993-6d0c-4438-8ad8-868267a45b13" />

<br><br>

### 💬 Chat Dashboard & User List

<br><br>

<img width="1600" height="899" alt="image" src="https://github.com/user-attachments/assets/ef4ba7ef-d7b5-472c-8e91-97ec64fe92cd" />

<br><br>

 Displays registered users, online/offline status, and contact search functionality.
 
 <br><br>
 
<img width="1600" height="898" alt="image" src="https://github.com/user-attachments/assets/d0bf28ec-6563-4574-9728-e867ef74f295" />

<br><br>

### 🟢 Online Status & Typing Indicator

<br><br>

Displays users' online availability and real-time typing status.

<br><br>

<img width="1600" height="871" alt="WhatsApp Image 2026-12-09 at 5 56 23 PM" src="https://github.com/user-attachments/assets/02127399-6606-4251-976d-5bdd9392a799" />

<br><br>

### ✓✓ Message Status & Read Receipts

<br><br>

WhatsApp-style message status indicators showing message progress:

✓ Single Grey Tick – Message sent.

✓✓ Double Grey Tick – Message delivered.

✓✓ Double Blue Tick – Message read.

<br><br>

<img width="1600" height="898" alt="image" src="https://github.com/user-attachments/assets/d0bf28ec-6563-4574-9728-e867ef74f295" />

<br><br>

### 📎 Media & Attachment Sharing

<br><br>


<img width="952" height="972" alt="WhatsApp Image 2026-12-09 at 5 58 22 PM" src="https://github.com/user-attachments/assets/30dc5f99-db17-4d72-8ceb-84b308fb1603" />

<br><br>

Supports sharing media attachments through the chat interface.

<br><br>

<img width="1600" height="810" alt="WhatsApp Image 2026-12-09 at 6 00 26 PM" src="https://github.com/user-attachments/assets/1f69462c-5ffa-423b-ae7c-033de0389669" />


### 👤 User Profile & Account Menu

<br><br>

 Provides access to user profile settings and logout functionality.
 
 <br><br>
 
<img width="951" height="987" alt="image" src="https://github.com/user-attachments/assets/acf6a182-718e-4962-8cf7-aaa9c9c329d8" />

<br><br>


### 🖼️ Profile Management & Avatar Update

 <br><br>
 
<img width="950" height="976" alt="image" src="https://github.com/user-attachments/assets/b1b9ef66-301c-4d58-b44e-7e1077997cf7" />

<br><br>

Allows users to view their profile information and update their profile picture.

<br><br>

<img width="947" height="987" alt="image" src="https://github.com/user-attachments/assets/8e0eebcd-21d8-46fa-a778-df2c7558c973" />

<br><br>

###  😊 Message Reactions

<br><br>

<img width="938" height="977" alt="image" src="https://github.com/user-attachments/assets/f1b26092-0797-401d-8b65-07163b7f2233" />

<br><br>

React to messages using emojis to make conversations more interactive.

<br><br>

<img width="1600" height="807" alt="image" src="https://github.com/user-attachments/assets/88185df6-25c8-4a73-a4fb-4c3020dd1262" />

<br><br>

### 📌 Pin & Unpin Messages

<br><br>

<img width="923" height="852" alt="image" src="https://github.com/user-attachments/assets/06ce5d0d-7f15-4f6f-8825-58929fdcba4b" />

<br><br>

Pin important messages for quick access within a conversation.

<br><br>

<img width="953" height="970" alt="image" src="https://github.com/user-attachments/assets/a985c35e-9352-4806-a9e2-1f1db0ae147b" />

<br><br>

Displays all pinned messages in a dedicated section within the chat

<br><br>

<img width="952" height="877" alt="image" src="https://github.com/user-attachments/assets/86848c0f-c1d0-4683-95e8-e14b4b35390d" />

<br><br>

<img width="1600" height="802" alt="image" src="https://github.com/user-attachments/assets/d088f79f-1200-4268-a1a3-a6ff9177a778" />

<br><br>

### ↗️ Forward Messages

<br><br>

<img width="995" height="966" alt="image" src="https://github.com/user-attachments/assets/3b6451a5-fed9-4697-ba7c-d7752d81fa34" />

<br><br>

Forward existing messages to other users with a simple action.

<br><br>

<img width="953" height="972" alt="image" src="https://github.com/user-attachments/assets/2a30fff9-4dc4-49f2-b062-740eaf206cee" />

<br><br>

<img width="1600" height="808" alt="image" src="https://github.com/user-attachments/assets/4782db50-4104-4732-b14f-0ed159a732f7" />

<br><br>

### 🗑️ Clear Chat Conversation

<br><br>

<img width="946" height="962" alt="image" src="https://github.com/user-attachments/assets/87091c43-9ab1-4743-8084-b740cc2d08dd" />

<br><br>

Clear conversation history with a confirmation prompt before deletion.

<br><br>

<img width="963" height="965" alt="image" src="https://github.com/user-attachments/assets/2b12af94-f8f9-42fc-9282-0c5fd6c630d6" />

<br><br>

<img width="1600" height="807" alt="image" src="https://github.com/user-attachments/assets/c777521f-aaec-4f0f-991f-a0af126c837f" />



