# Deployment Guide

This guide provides high-level deployment steps for hosting the Retro Snake AI game on two popular platforms.

## 🚀 Deployment Options

### Option 1: GitHub Pages (Free)
**Best for**: Personal projects, portfolios, open-source demos

### Option 2: AWS Amplify (Scalable)
**Best for**: Production apps, custom domains, advanced features

---

## 📦 GitHub Pages Deployment

### High-Level Steps

1. **Repository Setup**
   - Create public GitHub repository
   - Update `package.json` homepage URL
   - Push code to GitHub

2. **Enable GitHub Pages**
   - Go to repository Settings → Pages
   - Select deployment source (branch or GitHub Actions)
   - Configure custom domain (optional)

3. **Automatic Deployment**
   - GitHub Actions workflow builds and deploys automatically
   - Manual deployment available via `npm run deploy`
   - Live at `https://username.github.io/repo-name/`

4. **Updates**
   - Push to main branch triggers auto-deployment
   - Changes live in 1-2 minutes

---

## ☁️ AWS Amplify Deployment

### High-Level Steps

1. **AWS Setup**
   - Create AWS account
   - Access Amplify Console
   - Connect to GitHub repository

2. **Build Configuration**
   - Amplify auto-detects Vite build settings
   - Customize build commands if needed
   - Set environment variables (if any)

3. **Domain & SSL**
   - Amplify provides free HTTPS domain
   - Connect custom domain with automatic SSL
   - Configure DNS settings

4. **Continuous Deployment**
   - Auto-deploys on GitHub commits
   - Branch-based deployments available
   - Preview deployments for pull requests

5. **Advanced Features**
   - CDN distribution included
   - Performance monitoring
   - Custom headers and redirects

---

## 🔧 Build Requirements

Both platforms require:
- Node.js 16+ environment
- `npm run build` command
- Static file output in `dist/` folder

## 📊 Platform Comparison

| Feature | GitHub Pages | AWS Amplify |
|---------|-------------|-------------|
| **Cost** | Free | Free tier + usage |
| **Custom Domain** | Yes | Yes (with SSL) |
| **Build Time** | ~2-3 minutes | ~1-2 minutes |
| **CDN** | GitHub CDN | AWS CloudFront |
| **Analytics** | Limited | Built-in |
| **Scalability** | Basic | Enterprise |

---

## 🎯 Recommendation

- **Choose GitHub Pages** for simple demos and personal projects
- **Choose AWS Amplify** for production apps requiring advanced features

Both options work seamlessly with this static frontend application.

---

## 🔗 Live Demo

Current deployment: https://achalrastogi.github.io/retro-snake-ai/

---

**Ready to deploy? Pick your platform and start sharing! 🎮**