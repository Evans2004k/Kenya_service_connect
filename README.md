# Kenya Service Connect

**Connecting Service Consumers with Trusted Service Providers Across Kenya.**

Kenya Service Connect is a web-based service marketplace designed to bridge the gap between people seeking services and individuals or businesses offering those services across Kenya.

The platform provides a centralised digital space where consumers can discover service providers, explore available services, compare providers, and connect with professionals based on their needs and locations.

It also enables service providers to establish an online presence, reach more potential customers, and grow their businesses.

---

## Project Overview

In Kenya, many skilled professionals and small businesses rely on informal methods of advertising their services. At the same time, consumers often struggle to identify reliable service providers within their local areas.

Kenya Service Connect aims to address this challenge by providing an accessible online platform that brings both groups together.

The system supports different service categories, allowing users to find professionals such as plumbers, electricians, hairdressers, laundry service providers, transport operators, and other service businesses.

The platform is designed with the Kenyan market in mind, with support for local business information and pricing in Kenya Shillings (KSh).

## Main Objectives

- Connect service consumers with service providers through one online platform.
- Improve the visibility of small businesses and independent professionals.
- Make it easier for consumers to discover services within their local areas.
- Provide service providers with opportunities to reach more customers.
- Promote trust and transparency through provider profiles and customer ratings.
- Support the growth and digital transformation of local businesses in Kenya.

## Key Features

### 1. Consumer Accounts
- Consumer registration and login.
- Access to available service categories.
- Browse and discover service providers.
- View provider profiles and contact information.
- Review provider ratings.
- Access the platform without a provider subscription.

### 2. Service Provider Accounts
- Service provider registration and login.
- Create and manage business profiles.
- Display business names and contact information.
- Specify business locations.
- Select relevant service categories.
- Indicate whether services are available at the customer's location.
- Improve business visibility to potential customers.

### 3. Service Categories

The platform supports different service categories, including:

| Category | Examples |
|---|---|
| Plumbing | Pipe installation and repairs |
| Electrical Services | Electrical installation and maintenance |
| Hair and Beauty | Hairdressing and beauty services |
| Laundry | Washing and ironing services |
| Transport | Motorcycle and vehicle transport |
| Cargo Transport | Goods transportation and delivery |
| Other Services | Additional professional and local services |

### 4. Ratings and Reviews
The platform supports customer feedback to help consumers assess service providers and make more informed decisions.

### 5. Provider Subscription Model
Kenya Service Connect uses a subscription-based model for registered service providers.

- Consumers can access the platform without a provider subscription.
- Service providers are subject to a monthly subscription fee of **KSh 300**.

### 6. Administrative Dashboard
The platform provides administrative functionality for managing the system.

Administrative responsibilities include:
- Managing registered users.
- Monitoring service providers.
- Managing platform information.
- Overseeing system operations.

---

## Technology Stack

Kenya Service Connect is developed using modern web development technologies.

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Backend | Python / Django |
| Database | PostgreSQL |
| API Communication | REST API |
| Media Storage | Cloudinary |
| Static File Serving | WhiteNoise |
| Version Control | Git and GitHub |
| Backend Hosting | Render |
| Frontend Hosting | Render |

## System Architecture

The application follows a client-server architecture in which the frontend communicates with the backend through API requests.

```text
             USERS
               |
               |
       FRONTEND APPLICATION
         React + Vite
               |
               |
          REST API
               |
               |
       DJANGO BACKEND
               |
       +-------+-------+
       |       |       |
       |       |       |
   PostgreSQL  |   Cloudinary
   Database    |   Media Storage
               |
          WhiteNoise
         Static Files
```

**Architecture explanation:**

- **Frontend:** Provides the user interface through which consumers, service providers, and administrators interact with the system.
- **Backend:** Handles application logic, authentication, business operations, and API requests.
- **PostgreSQL:** Stores application data, including user and service-related records.
- **Cloudinary:** Stores and manages uploaded media files.
- **WhiteNoise:** Serves collected Django static files in the deployed backend environment.

---

## Project Structure

The project is organised into separate frontend and backend applications.

```text
Kenya_service_connect/
│
├── backend/
│   ├── accounts/
│   ├── providers/
│   ├── reviews/
│   ├── services/
│   ├── subscriptions/
│   ├── bookings/
│   ├── backend/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

*Note: The structure above highlights the main project directories. Individual files and additional folders may vary as development progresses.*

---

## Installation and Setup

To run Kenya Service Connect locally, ensure that you have installed:

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Evans2004k/Kenya_service_connect.git
```

Navigate into the project directory:

```bash
cd Kenya_service_connect
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv my-venv
```

Activate the virtual environment on Windows:

```powershell
..\my-venv\Scripts\Activate.ps1
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Configure the required environment variables and database connection using your local development settings.

Apply database migrations:

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Collect static files:

```bash
python manage.py collectstatic_local --noinput
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend will normally be accessible at:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Configure the frontend environment variables, including the backend API base URL.

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local frontend address in the terminal.

---

## Deployment

The application is deployed using Render.

| Application | Deployment |
|---|---|
| Frontend | https://kenyaconnect-frontend.onrender.com |
| Backend | https://kenyaconnect-backend.onrender.com |
| Backend API | https://kenyaconnect-backend.onrender.com/api/ |

The backend deployment uses Django, PostgreSQL, Cloudinary, and WhiteNoise.

The frontend deployment uses React and Vite.

Deployment configuration and environment variables are managed through the Render dashboard.

---

## Security and Configuration

Sensitive configuration values should be stored in environment variables rather than committed to the GitHub repository.

Examples include:

- Django secret key.
- Database credentials.
- Cloudinary credentials.
- Allowed host configuration.
- Frontend API configuration.

The `.gitignore` file excludes sensitive environment files, Python cache files, virtual environments, and generated static files.

---

## Future Improvements

Possible future enhancements include:

- Integration of secure online payment services such as M-Pesa.
- Advanced location-based service discovery.
- Improved provider verification.
- In-platform messaging between consumers and providers.
- Booking and appointment management enhancements.
- Notifications for consumers and providers.
- Advanced analytics and reporting for administrators.
- Mobile application development.

---

## Project Status

**Development and deployment:** Ongoing.

Kenya Service Connect is being developed incrementally, with continued improvements to its functionality, user experience, security, and deployment infrastructure.

## Contribution

Contributions, suggestions, and feedback are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Commit your changes.
5. Submit a pull request describing your contribution.

## Author

**Evans Mawira**

Information Technology Student | Web Developer

GitHub: [Evans2004k](https://github.com/Evans2004k)

## License

A license has not yet been specified for this project. All rights are reserved by the author unless a license is added to the repository.

---

**Kenya Service Connect — Connecting People, Services, and Opportunities Across Kenya.**
