# Deployment Guide (How to put your app online)

To make your app accessible to everyone on the internet (like `https://my-disaster-app.onrender.com`), you need to deploy it.

Since this is a **Full Stack App** (Backend + Frontend + Database), you cannot use simple static hosting. You need a server and a cloud database.

We recommend **Render** (for hosting) and **MongoDB Atlas** (for the database) as they have free tiers.

## Step 1: Move Database to the Cloud (MongoDB Atlas)
Your local MongoDB (`localhost`) cannot be accessed by the online server. You need a cloud database.

1.  Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up.
2.  Create a free **Shared Cluster**.
3.  Create a **Database User** (username/password). **Remember these!**
4.  In "Network Access", allow access from **Anywhere** (`0.0.0.0/0`).
5.  Get your **Connection String**:
    - Click "Connect" > "Drivers".
    - It looks like: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority`
    - Replace `<username>` and `<password>` with your actual details.
    - **Save this string.**

## Step 2: Prepare Your Code
1.  Create a **GitHub Repository** and push your code there.
    - If you haven't used Git before, you can upload files manually or use GitHub Desktop.
    - Ensure your `.gitignore` includes `node_modules` and `.env` (do NOT upload these).

## Step 3: Deploy to Render
1.  Sign up at [Render.com](https://render.com/).
2.  Click **"New +"** and select **"Web Service"**.
3.  Connect your GitHub repository.
4.  Configure the service:
    - **Name**: `disaster-alert-system` (or whatever you like)
    - **Runtime**: `Node`
    - **Build Command**: `npm install && npm run build`
    - **Start Command**: `npm start`
5.  **Environment Variables** (Click "Advanced"):
    - Add the following keys and values:
        - `MONGO_URI`: (Paste your MongoDB Atlas connection string from Step 1)
        - `JWT_SECRET`: (Create a long random secret password)
        - `NODE_ENV`: `production`
        - `SMTP_USER`: (Your email for alerts)
        - `SMTP_PASS`: (Your email app password)
6.  Click **"Create Web Service"**.

## Step 4: Done!
Render will take a few minutes to build and deploy. Once finished, it will give you a URL (e.g., `https://disaster-alert-system.onrender.com`).

- Open that URL on your phone or laptop.
- **Note**: Since this is a fresh database, you will need to **Sign Up** again.
