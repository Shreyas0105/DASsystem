# Deployment Guide (Recommended: Render)

Since you want to use **one platform**, **Render** is the best choice.
**Why?** Your app uses **Socket.IO** (for the SOS feature), which requires a server that stays running. Vercel shuts down servers, which breaks the SOS feature. Render keeps it running.

## Step 1: Move Database to the Cloud (MongoDB Atlas)
1.  Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up.
2.  Create a free **Shared Cluster**.
3.  Create a **Database User** (username/password).
4.  In "Network Access", allow access from **Anywhere** (`0.0.0.0/0`).
5.  Get your **Connection String** (save it for later).

## Step 2: Push Code to GitHub
1.  Create a repository on GitHub.
2.  Upload your project files (excluding `node_modules` and `.env`).

## Step 3: Deploy to Render (The "One" Platform)
1.  Sign up at [Render.com](https://render.com/).
2.  Click **"New +"** -> **"Web Service"**.
3.  Connect your GitHub repository.
4.  **Settings**:
    - **Name**: `disaster-alert-system`
    - **Runtime**: `Node`
    - **Build Command**: `npm install && npm run build`
    - **Start Command**: `npm start`
5.  **Environment Variables** (Advanced):
    - `MONGO_URI`: (Your MongoDB Connection String)
    - `JWT_SECRET`: (Any secret password)
    - `NODE_ENV`: `production`
    - `SMTP_USER`: (Your email)
    - `SMTP_PASS`: (Your email password)
6.  Click **"Create Web Service"**.

## Done!
Render will build your Frontend AND Backend together.
You will get one URL (e.g., `https://disaster-alert.onrender.com`) that works for everything.
