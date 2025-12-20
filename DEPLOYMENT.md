# Deployment Guide

## 🚀 Deploy to GitHub Pages

This guide will help you deploy the Retro Snake Game to GitHub Pages for free hosting.

### Prerequisites

- GitHub account
- Git installed on your computer
- Node.js and npm installed

### Step 1: Prepare Your Repository

1. **Create a new repository on GitHub**
   - Go to [GitHub](https://github.com) and create a new repository
   - Name it `retro-snake-game` (or any name you prefer)
   - Make it public (required for free GitHub Pages)
   - Don't initialize with README (we already have one)

2. **Update the homepage URL in package.json**
   ```json
   "homepage": "https://YOUR_GITHUB_USERNAME.github.io/retro-snake-game"
   ```
   Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username.

### Step 2: Initialize Git and Push Code

```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit the code
git commit -m "Initial commit: Retro Snake Game"

# Add your GitHub repository as origin
git remote add origin https://github.com/YOUR_USERNAME/retro-snake-game.git

# Push to GitHub
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. **Go to your repository on GitHub**
2. **Click on "Settings" tab**
3. **Scroll down to "Pages" section**
4. **Under "Source", select "Deploy from a branch"**
5. **Select "gh-pages" branch** (it will be created automatically)
6. **Click "Save"**

### Step 4: Automatic Deployment

The repository includes a GitHub Actions workflow that will:
- Automatically build the project when you push to main
- Deploy to GitHub Pages
- Make your game live at `https://YOUR_USERNAME.github.io/retro-snake-game/`

### Step 5: Manual Deployment (Alternative)

If you prefer to deploy manually:

```bash
# Build and deploy
npm run deploy
```

This will:
1. Build the production version
2. Push the built files to the `gh-pages` branch
3. GitHub Pages will automatically serve from that branch

### Step 6: Access Your Live Game

After deployment (usually takes 1-2 minutes), your game will be available at:
```
https://YOUR_USERNAME.github.io/retro-snake-game/
```

## 🔧 Troubleshooting

### Common Issues

**404 Error on GitHub Pages**
- Check that the repository is public
- Verify the base URL in `vite.config.js` matches your repository name
- Ensure GitHub Pages is enabled in repository settings

**Build Fails**
- Run `npm install` to ensure all dependencies are installed
- Check that Node.js version is 16 or higher
- Verify TypeScript compilation with `npm run build`

**Deployment Fails**
- Check GitHub Actions logs in the "Actions" tab
- Ensure you have push permissions to the repository
- Verify the workflow file is in `.github/workflows/deploy.yml`

### Custom Domain (Optional)

To use a custom domain:

1. **Add CNAME file** to the `public` folder:
   ```
   yourdomain.com
   ```

2. **Configure DNS** with your domain provider:
   - Add CNAME record pointing to `YOUR_USERNAME.github.io`

3. **Update GitHub Pages settings** to use your custom domain

## 📱 Sharing Your Game

Once deployed, you can share your game by:
- Sending the GitHub Pages URL to friends
- Adding the link to your portfolio
- Sharing on social media
- Embedding in other websites (if desired)

## 🔄 Updates

To update your deployed game:
1. Make changes to your code
2. Commit and push to main branch
3. GitHub Actions will automatically rebuild and redeploy
4. Changes will be live in 1-2 minutes

---

**Enjoy sharing your Retro Snake Game with the world! 🐍🎮**