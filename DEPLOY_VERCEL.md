# Deploying SkySync Frontend to Vercel

This guide explains how to deploy the SkySync frontend to Vercel. Note that Vercel is best for frontend deployments - your backend services will need to be deployed separately (see Backend Deployment section below).

## Prerequisites

1. A Vercel account (sign up at https://vercel.com)
2. Your backend API running somewhere accessible (see options below)
3. Git repository pushed to GitHub/GitLab/Bitbucket

## Quick Deploy

### Option 1: Deploy via Vercel Dashboard

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Vercel will auto-detect the configuration from `vercel.json`
4. Add environment variables (see below)
5. Click Deploy

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy (from project root)
vercel

# For production deployment
vercel --prod
```

## Environment Variables

In your Vercel project settings (Settings → Environment Variables), add:

```
VITE_API_BASE=https://your-backend-api.com
```

**Important**: 
- Replace `https://your-backend-api.com` with your actual backend API URL
- This will be automatically injected into the frontend at build time
- The build script (`scripts/inject-env.js`) handles the injection

Optional environment variables:
```
FEATURE_FLAG_DEMO_MODE=false
FEATURE_FLAG_NEW_UI=true
```

## Build Configuration

The `vercel.json` file is already configured with:
- Build command: `npm run frontend:build && npm run frontend:css`
- Output directory: `services/frontend/dist`
- SPA routing: All routes redirect to `index.html` for client-side routing

## Backend Deployment Options

Since Vercel can't host your full microservices stack, you have several options:

### Option 1: Deploy Backend to Railway (Recommended for Quick Setup)

Railway is great for deploying Docker containers and databases:

1. Sign up at https://railway.app
2. Create a new project
3. Add PostgreSQL, Redis services
4. Deploy your API Gateway service
5. Update `VITE_API_BASE` in Vercel to point to Railway URL

### Option 2: Deploy Backend to Render

1. Sign up at https://render.com
2. Create a new Web Service
3. Connect your GitHub repo
4. Set build command: `npm install && npm run build`
5. Set start command: `npm start`
6. Add PostgreSQL and Redis services
7. Update environment variables

### Option 3: Deploy Backend to AWS/GCP/Azure

For production, you might want to use cloud providers:
- **AWS**: Use ECS/Fargate for containers, RDS for PostgreSQL, ElastiCache for Redis
- **GCP**: Use Cloud Run for services, Cloud SQL for PostgreSQL, Memorystore for Redis
- **Azure**: Use Container Instances, Azure Database for PostgreSQL, Azure Cache for Redis

### Option 4: Keep Backend Local (Development Only)

For development/testing, you can:
1. Run backend locally: `make up`
2. Use a tunneling service like ngrok: `ngrok http 8080`
3. Set `VITE_API_BASE` in Vercel to the ngrok URL

## Post-Deployment Checklist

- [ ] Verify frontend loads at your Vercel URL
- [ ] Test login functionality
- [ ] Verify API calls work (check browser console)
- [ ] Test all major features (booking, search, etc.)
- [ ] Check that environment variables are set correctly
- [ ] Verify CORS is configured on your backend to allow Vercel domain

## Troubleshooting

### Build Fails

- Check that all dependencies are in `package.json`
- Verify Node.js version (Vercel uses Node 18 by default)
- Check build logs in Vercel dashboard

### API Calls Fail

- Verify `VITE_API_BASE` environment variable is set
- Check CORS settings on your backend
- Verify backend is accessible from the internet
- Check browser console for specific error messages

### Routing Issues

- The `vercel.json` rewrite rule should handle SPA routing
- If routes don't work, verify the rewrite configuration

## Custom Domain

To use your own domain:

1. Go to Vercel project settings
2. Click "Domains"
3. Add your domain
4. Follow DNS configuration instructions
5. Update CORS on backend to include your custom domain

## Continuous Deployment

Vercel automatically deploys on every push to your main branch. For other branches, it creates preview deployments.

To disable auto-deploy or configure branch settings:
1. Go to project settings
2. Click "Git"
3. Configure deployment settings

## Cost Considerations

- **Vercel**: Free tier includes 100GB bandwidth/month, unlimited deployments
- **Railway**: Free tier includes $5/month credit
- **Render**: Free tier available but with limitations

For production, consider upgrading to paid plans for better performance and reliability.

