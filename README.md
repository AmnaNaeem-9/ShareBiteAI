<<<<<<< HEAD

# ShareBite AI — Rescue • Relieve • Nourish

**An AI-powered food rescue platform connecting food donors with organizations that need food.**

ShareBite AI is a web-based food donation platform designed to reduce edible food waste and support communities facing food insecurity. It connects food donors, such as restaurants and bakeries, with recipient organizations, such as NGOs, shelters, and community kitchens.

The platform allows donors to publish surplus food donations, enables recipient organizations to discover and request available food, and uses a machine learning-based matching system to recommend compatible donor-recipient opportunities.

## 🌐 Live Demo

**Try ShareBite AI here:**
[https://share-bite-ai.vercel.app](https://share-bite-ai.vercel.app)

Explore our AI-powered food donation platform, connecting food donors with organizations in need.

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Machine Learning](#machine-learning)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Services](#api-services)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

## About the Project

A significant amount of edible food is discarded while many communities struggle to access sufficient food. ShareBite AI aims to help bridge this gap by providing a digital platform where food donors and recipient organizations can connect.

Instead of relying on informal communication, donors can list surplus food with relevant details, while recipient organizations can explore available donations and submit requests.

The platform also incorporates machine learning to support donor-recipient compatibility recommendations.

## Key Features

### Donor Features

- Donor registration and login.
- Donor dashboard.
- Publish surplus food donations.
- Upload donation images.
- Manage donation history.
- View AI-powered recipient recommendations.
- Manage organization profiles and account settings.

### Recipient Features

- Recipient organization registration and login.
- Organization dashboard.
- Browse available food donations.
- View donation details.
- Submit food donation requests.
- Manage received and submitted requests.
- Review request statuses.
- Manage organization profiles and settings.

### Shared Features

- Role-based authentication and authorization.
- Secure password hashing.
- JWT-based authentication using HTTP-only cookies.
- Password reset through email.
- Cloudinary-based image storage.
- MongoDB database integration.
- Machine learning-based compatibility recommendations.

## Technology Stack

| Component         | Technologies                          |
| ----------------- | ------------------------------------- |
| Frontend          | React, JavaScript, Vite, React Router |
| Backend           | Node.js, Express.js                   |
| Database          | MongoDB Atlas, Mongoose               |
| Authentication    | JWT, bcryptjs                         |
| Validation        | Zod                                   |
| Image Storage     | Cloudinary                            |
| Email             | Nodemailer                            |
| Machine Learning  | Python, FastAPI, Scikit-learn         |
| Data Processing   | Pandas, NumPy                         |
| Model Persistence | Joblib                                |

## Project Architecture

ShareBite AI consists of three main application services:

1. **Frontend:** A React application providing separate interfaces for donors and recipient organizations.
2. **Backend:** An Express REST API responsible for authentication, donations, requests, organizations, and communication with the ML service.
3. **Machine Learning Service:** A Python FastAPI application that provides model-based matching predictions and rankings.

The backend communicates with MongoDB Atlas to store application data and communicates with the ML service to obtain compatibility predictions.

## Machine Learning

ShareBite AI incorporates a Random Forest classification model to support donor-recipient compatibility matching.

The matching workflow uses available donation and organization information to generate compatibility recommendations.

The model is trained using a synthetically generated dataset. Its evaluation results therefore represent performance on synthetic, rule-generated examples and should not be interpreted as verified real-world matching accuracy.

The trained model is saved using Joblib and loaded by the FastAPI service.

## Project Structure

```text
ShareBiteAI/
│
├── client/                 # React frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── routes/
│       └── services/
│
├── server/                 # Node.js and Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── validators/
│
├── ml-service/             # Python ML service
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   ├── artifacts/
│   ├── datasets/
│   └── training/
│
├── docs/                   # Project documentation
│
├── .gitignore
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm.
- Python 3.10 or later.
- MongoDB Atlas account.
- Cloudinary account.
- SMTP email credentials for password reset functionality.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ShareBiteAI
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual repository URL.

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Set Up the ML Service

Open another terminal:

```bash
cd ml-service
python -m venv venv
```

Activate the virtual environment:

**Windows:**

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Configure the required environment variables for the frontend, backend, and ML service.

Refer to the environment variable documentation and `.env.example` file.

Never commit real credentials, passwords, API secrets, or database connection strings.

### 6. Start the Application

Start each service in its own terminal. See [Running the Application](#running-the-application) for the commands.

## Environment Variables

The application requires configuration for:

- MongoDB Atlas connection.
- JWT authentication.
- Cloudinary image storage.
- SMTP email service.
- Frontend and backend communication.
- ML service URL.

Use placeholder values in example configuration files. Set actual credentials privately in the appropriate deployment environment.

## Running the Application

Start the frontend:

```bash
cd client
npm run dev
```

Start the backend:

```bash
cd server
npm run dev
```

Start the ML service:

```bash
cd ml-service
venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

The default local development addresses are:

| Service              | Address                          |
| -------------------- | -------------------------------- |
| Frontend             | http://localhost:5173            |
| Backend              | http://localhost:5000            |
| Backend Health Check | http://localhost:5000/api/health |
| ML Service           | http://localhost:8000            |
| ML API Documentation | http://localhost:8000/docs       |

## API Services

The backend provides REST API functionality for:

- Authentication and user management.
- Food donation management.
- Donation request management.
- Organization profiles.
- Matching recommendations.
- Notifications and settings.
- Analytics.

The ML service provides endpoints for matching predictions and rankings.

Detailed endpoint information will be maintained in [`docs/api-documentation.md`](docs/api-documentation.md).

## Future Improvements

- Integration with real-world food donation and recipient data.
- Improved quantity and dietary compatibility checks.
- More precise location-based matching.
- Demand forecasting using additional real-world data.
- Enhanced food rescue impact analytics.
- Deployment and monitoring improvements.

## Contributing

Contributions, suggestions, and improvements are welcome.

For major changes, please open an issue to discuss the proposed changes before submitting a pull request.

## License

A license has not yet been specified for this project.
======================================================

# ShareBiteAI

AI-powered food rescue platform connecting food donors with organizations in need
