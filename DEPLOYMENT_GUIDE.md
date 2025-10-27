# Deployment Guide - Vercel + Hugging Face Space

## Prerequisites
- Your YOLOv8 models are already hosted on Hugging Face Space
- You have API keys for each document type (Aadhaar, PAN, Driving License)

## Step 1: Add Environment Variables to Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings → Environment Variables**
3. Add the following variables:

\`\`\`
HF_SPACE_URL=https://huggingface.co/spaces/Monike123/Document_API_End_points
HF_AADHAAR_API_KEY=<your_aadhaar_key>
HF_PAN_API_KEY=<your_pan_key>
HF_DRIVING_LICENSE_API_KEY=<your_driving_license_key>
\`\`\`

## Step 2: Deploy to Vercel

\`\`\`bash
# 1. Push your code to GitHub
git add .
git commit -m "Integrate HF Space API"
git push origin main

# 2. Vercel will automatically deploy from GitHub
# Or manually deploy:
vercel deploy --prod
\`\`\`

## Step 3: Test the Deployment

1. Go to your Vercel app URL
2. Sign up with a test account
3. Upload a document and test masking/extraction
4. Verify results are saved and downloadable

## Security Notes

- ✅ API keys are stored securely in Vercel environment variables
- ✅ API keys are never exposed to the client
- ✅ All API calls go through your Next.js backend
- ✅ HF Space API validates requests with x-api-key header
- ✅ Rate limiting is handled by HF Space

## Troubleshooting

**"API key not configured" error:**
- Check that all environment variables are set in Vercel
- Verify the exact key names match

**"HF Space API error" response:**
- Check that your HF Space is running
- Verify the HF_SPACE_URL is correct
- Check HF Space logs for detailed errors

**Timeout errors:**
- HF Space might be sleeping (free tier). Wake it up by visiting the URL
- Consider upgrading HF Space to a paid tier for production

## Local Development

\`\`\`bash
# 1. Create .env.local file
cp .env.example .env.local

# 2. Add your actual API keys to .env.local
# 3. Run locally
npm run dev
\`\`\`

**Important:** Never commit .env.local to Git!
