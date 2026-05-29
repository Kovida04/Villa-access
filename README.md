# Serene Palms - Villa Access System

A polyglot persistence system built for the Serene Palms estate, utilizing three databases to manage invitations, layout specs, vendor interactions, and access control.

## Databases Used

- MongoDB: Stores unstructured property details (generic, premium, and sensitive data blocks).
- PostgreSQL: Manages user details, authentication, access approvals, and contractor statuses.
- Neo4j: Maps relationship paths between guests, admins, and vendors in real-time.

## Key Features

- Invite Portal: Public landing page showing event dates and plot configurations.
- Restricted Floor Layouts: Shows Ground Floor publicly; First Floor is restricted to logged-in users.
- Material Specifications: Tabbed view (Overview, Premium, Sensitive, Confidential) that restricts data based on user credentials.
- Vendor Directory: Interactive list of contractors with contact request workflows and outcome logging.
- Host Control Panel: Admin dashboard displaying stats, pending requests, a raw MongoDB CMS editor, announcement posting, and Neo4j graph nodes.

## How to Run

### 1. Environment Configurations

Create a `.env` file in the `server` folder:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/villa_data

PG_USER=your_postgres_user
PG_HOST=localhost
PG_DATABASE=villa_access
PG_PASSWORD=your_postgres_password
PG_PORT=5432

NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_neo4j_password
```

Create a `.env` file in the `client` folder:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 2. Setup and Startup

#### Backend Server
```bash
cd server
npm install
node seed.js    # Seed MongoDB data
node syncDB.js  # Sync relational tables into Neo4j graph nodes
npm run dev     # Starts server on port 5000
```

#### Frontend Client
```bash
cd client
npm install
npm start       # Starts dev server on port 3010
```
