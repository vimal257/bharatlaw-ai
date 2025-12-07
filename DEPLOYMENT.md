# 🚀 Deployment Guide - BharatLaw AI

Complete guide to deploy your legal document analysis platform to production.

## 📋 Table of Contents
1. [Quick Deploy (Recommended)](#quick-deploy-recommended)
2. [Vercel + Render (Free Tier)](#option-1-vercel--render-free)
3. [Netlify + Railway](#option-2-netlify--railway)
4. [AWS Deployment](#option-3-aws-deployment)
5. [DigitalOcean](#option-4-digitalocean)
6. [Custom VPS](#option-5-custom-vps)

---

## 🎯 Quick Deploy (Recommended)

**Best for:** Fast deployment, free tier available, automatic SSL

### Frontend: Vercel
### Backend: Render

**Total Time:** ~15 minutes
**Cost:** Free tier available

---

## Option 1: Vercel + Render (FREE)

### Part A: Deploy Backend to Render

#### Step 1: Prepare Backend for Deployment

1. **Create `render.yaml` in project root:**

```yaml
services:
  - type: web
    name: bharatlaw-backend
    env: node
    region: oregon
    plan: free
    buildCommand: cd server && npm install
    startCommand: cd server && npm start
    envVars:
      - key: GEMINI_API_KEY
        sync: false
      - key: PORT
        value: 3001
      - key: NODE_ENV
        value: production
```

2. **Update `server/index.js` for production:**

Add at the top after imports:
```javascript
// Production CORS configuration
const allowedOrigins = [
  'http://localhost:8080',
  'https://your-app.vercel.app', // Update this after deploying frontend
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

#### Step 2: Deploy to Render

1. Go to [render.com](https://render.com) and sign up
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name:** `bharatlaw-backend`
   - **Region:** Oregon (Free)
   - **Branch:** `main`
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables:
   - `GEMINI_API_KEY`: Your Gemini API key
   - `PORT`: `3001`
   - `NODE_ENV`: `production`
6. Click **"Create Web Service"**
7. Wait for deployment (5-10 minutes)
8. Copy your backend URL: `https://bharatlaw-backend.onrender.com`

### Part B: Deploy Frontend to Vercel

#### Step 1: Prepare Frontend

1. **Create `vercel.json` in project root:**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

2. **Update API URL in `src/services/api.ts`:**

```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD 
    ? 'https://bharatlaw-backend.onrender.com' 
    : 'http://localhost:3001');
```

3. **Create `.env.production` file:**

```env
VITE_API_URL=https://bharatlaw-backend.onrender.com
```

#### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up
2. Click **"Add New"** → **"Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Add Environment Variable:
   - `VITE_API_URL`: `https://bharatlaw-backend.onrender.com`
6. Click **"Deploy"**
7. Wait for deployment (2-3 minutes)
8. Your site is live! 🎉

#### Step 3: Update CORS

Go back to Render and update the allowed origins in your backend code with your Vercel URL.

---

## Option 2: Netlify + Railway

### Part A: Deploy Backend to Railway

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click **"New Project"** → **"Deploy from GitHub repo"**
4. Select your repository
5. Add Environment Variables:
   ```
   GEMINI_API_KEY=your_key
   PORT=3001
   NODE_ENV=production
   ```
6. Railway will auto-detect Node.js and deploy
7. Copy your backend URL

### Part B: Deploy Frontend to Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect to GitHub
4. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Add Environment Variable:
   - `VITE_API_URL`: Your Railway backend URL
6. Click **"Deploy site"**

---

## Option 3: AWS Deployment

### Frontend: AWS S3 + CloudFront
### Backend: AWS EC2 or Elastic Beanstalk

#### Step 1: Build Frontend

```bash
npm run build
```

#### Step 2: Deploy to S3

```bash
# Install AWS CLI
aws configure

# Create S3 bucket
aws s3 mb s3://bharatlaw-ai

# Upload build files
aws s3 sync dist/ s3://bharatlaw-ai --acl public-read

# Enable static website hosting
aws s3 website s3://bharatlaw-ai --index-document index.html
```

#### Step 3: Setup CloudFront (Optional - for HTTPS)

1. Go to AWS CloudFront console
2. Create distribution
3. Point to S3 bucket
4. Enable HTTPS
5. Add custom domain (optional)

#### Step 4: Deploy Backend to EC2

```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone your-repo-url
cd bharatlaw-ai/server

# Install dependencies
npm install

# Install PM2 for process management
sudo npm install -g pm2

# Create .env file
nano .env
# Add your environment variables

# Start application
pm2 start index.js --name bharatlaw-backend
pm2 startup
pm2 save

# Setup Nginx reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/bharatlaw
```

**Nginx configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/bharatlaw /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Option 4: DigitalOcean

### Using DigitalOcean App Platform

1. Go to [digitalocean.com](https://digitalocean.com)
2. Create account
3. Click **"Create"** → **"Apps"**
4. Connect GitHub repository
5. Configure:
   - **Backend:**
     - Type: Web Service
     - Build Command: `cd server && npm install`
     - Run Command: `cd server && npm start`
     - HTTP Port: 3001
   - **Frontend:**
     - Type: Static Site
     - Build Command: `npm run build`
     - Output Directory: `dist`
6. Add Environment Variables
7. Click **"Create Resources"**

**Cost:** ~$5-12/month

---

## Option 5: Custom VPS (Ubuntu)

### Full Stack on Single Server

#### Step 1: Setup Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Nginx
sudo apt install nginx -y

# Install Git
sudo apt install git -y
```

#### Step 2: Clone and Setup

```bash
# Clone repository
cd /var/www
sudo git clone your-repo-url bharatlaw-ai
cd bharatlaw-ai

# Setup backend
cd server
sudo npm install
sudo nano .env  # Add environment variables

# Setup frontend
cd ..
sudo npm install
sudo npm run build
```

#### Step 3: Configure PM2

```bash
# Install PM2
sudo npm install -g pm2

# Start backend
cd server
pm2 start index.js --name bharatlaw-backend
pm2 startup
pm2 save
```

#### Step 4: Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/bharatlaw
```

**Nginx configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /var/www/bharatlaw-ai/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/bharatlaw /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 5: Setup SSL

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 🔧 Post-Deployment Checklist

### 1. Environment Variables
- [ ] GEMINI_API_KEY configured
- [ ] PORT configured
- [ ] NODE_ENV set to production
- [ ] VITE_API_URL pointing to backend

### 2. Security
- [ ] HTTPS enabled (SSL certificate)
- [ ] CORS configured correctly
- [ ] API keys not exposed in frontend
- [ ] Rate limiting enabled (optional)

### 3. Performance
- [ ] Frontend build optimized
- [ ] Images compressed
- [ ] CDN configured (optional)
- [ ] Caching headers set

### 4. Monitoring
- [ ] Error tracking setup (Sentry)
- [ ] Uptime monitoring (UptimeRobot)
- [ ] Analytics (optional)

### 5. Domain
- [ ] Custom domain configured
- [ ] DNS records updated
- [ ] SSL certificate valid

---

## 🌐 Custom Domain Setup

### For Vercel:
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

### For Render:
1. Go to Settings → Custom Domain
2. Add your domain
3. Update DNS:
   ```
   Type: CNAME
   Name: @
   Value: your-app.onrender.com
   ```

---

## 💰 Cost Comparison

| Platform | Frontend | Backend | Total/Month | Free Tier |
|----------|----------|---------|-------------|-----------|
| Vercel + Render | Free | Free | $0 | ✅ Yes |
| Netlify + Railway | Free | $5 | $5 | ⚠️ Limited |
| AWS | $1-5 | $5-10 | $6-15 | ✅ 12 months |
| DigitalOcean | - | $12 | $12 | ❌ No |
| Custom VPS | - | $5-20 | $5-20 | ❌ No |

---

## 🚨 Common Issues

### Issue: CORS Error
**Solution:** Update allowed origins in backend

### Issue: API Key Not Working
**Solution:** Check environment variables are set correctly

### Issue: Build Fails
**Solution:** Check Node.js version (use 18.x)

### Issue: 404 on Refresh
**Solution:** Configure rewrites in hosting platform

---

## 📊 Monitoring & Analytics

### Recommended Tools:
- **Uptime:** [UptimeRobot](https://uptimerobot.com) (Free)
- **Errors:** [Sentry](https://sentry.io) (Free tier)
- **Analytics:** [Plausible](https://plausible.io) or Google Analytics
- **Performance:** [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)

---

## 🔄 CI/CD Setup

### GitHub Actions (Automatic Deployment)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm install
    
    - name: Build
      run: npm run build
      env:
        VITE_API_URL: ${{ secrets.API_URL }}
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## 📝 Final Steps

1. **Test Everything:**
   - Upload a document
   - Try all features
   - Test on mobile
   - Check all languages

2. **Update README:**
   - Add live demo link
   - Update installation instructions

3. **Share:**
   - Add to portfolio
   - Share on social media
   - Submit to directories

---

## 🎉 You're Live!

Your BharatLaw AI platform is now accessible to users worldwide!

**Next Steps:**
- Monitor performance
- Gather user feedback
- Plan feature updates
- Scale as needed

---

**Need Help?** Check the troubleshooting section or create an issue on GitHub.
