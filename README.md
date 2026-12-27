Rohit Kumar Ambedkar – Personal Portfolio

A modern and responsive personal portfolio website built using the MERN stack. This portfolio showcases my skills, education, projects, and development journey.

🚀 Features

- Responsive and modern portfolio design
- Dynamic Projects Section
- GitHub Repository Integration
- Dynamic Skills Management
- Education Management
- Contact Form
- Admin Login and Dashboard
- Add, Update and Delete Skills
- Add and Delete Projects
- Contact Message Management
- Email Reply System using Nodemailer
- MongoDB Database Integration

🛠️ Tech Stack

Frontend

- React.js
- Vite
- JavaScript
- CSS3
- React Router

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Nodemailer

📂 Project Structure

rohit-mern-portfolio/
│
├── client/
│   └── src/
│       ├── Portfolio.jsx
│       ├── AdminDashboard.jsx
│       ├── AdminLogin.jsx
│       └── style.css
│
└── server/
    ├── models/
    ├── routes/
    ├── middleware/
    ├── server.js
    └── .env

⚙️ Installation & Setup

1. Clone Repository

git clone https://github.com/YOUR_USERNAME/rohit-mern-portfolio.git

2. Setup Backend

cd rohit-mern-portfolio/server
npm install

Create a ".env" file inside the server folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

EMAIL_USER=your_gmail@gmail.com
EMAIL_APP_PASSWORD=your_gmail_app_password

Start Backend:

node server.js

3. Setup Frontend

Open another terminal:

cd rohit-mern-portfolio/client
npm install
npm run dev

Open:

http://localhost:5173

🔐 Security

- Admin routes are protected using JWT authentication.
- Environment variables are used for sensitive credentials.
- Never upload your ".env" file or private credentials to GitHub.

👨‍💻 Developer

Rohit Kumar Ambedkar

Computer Science Engineering Student

GitHub: https://github.com/YOUR_USERNAME

⭐ Support

If you like this project, consider giving it a star on GitHub!

---

Made with ❤️ by Rohit Kumar Ambedkar
