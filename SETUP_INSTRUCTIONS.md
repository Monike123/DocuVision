# DocMask AI - Setup Instructions

## Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- Git

## Installation

### 1. Clone and Install Dependencies

\`\`\`bash
# Install Node dependencies
npm install

# Install Python dependencies
pip install -r requirements.txt
\`\`\`

### 2. Setup Models Directory

Create a `models` directory in the project root and add your YOLOv8 models:

\`\`\`bash
mkdir -p models
# Place your models here:
# - models/best.pt (Aadhaar card model)
# - models/Pan_best.pt (PAN card model)
# - models/DL_best.pt (Driving License model)
\`\`\`

### 3. Create Data Directory

\`\`\`bash
mkdir -p data/results
\`\`\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

The app will be available at `http://localhost:3000`

## Default Credentials

**User Account:**
- Email: `user@example.com`
- Password: `password123`

**Admin Account:**
- Email: `admin@docmask.ai`
- Password: `admin123`

## Features

### User Dashboard
- Upload documents (Aadhaar, PAN, Driving License)
- Choose between masking or extraction operations
- View processing results
- Download masked images or extracted data as CSV

### Admin Dashboard
- View all processing results
- View all registered users
- Download all results as CSV
- Statistics and analytics

## API Endpoints

### Authentication
- `POST /api/auth/login` - User/Admin login
- `POST /api/auth/signup` - User registration

### Processing
- `POST /api/process` - Process document (mask/extract)

### Admin
- `GET /api/admin/results` - Get all processing results
- `GET /api/admin/users` - Get all users

### Downloads
- `GET /api/download/image` - Download processed image
- `POST /api/download/csv` - Download extracted data as CSV
- `GET /api/download/all-results` - Download all results as CSV

## Deployment to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables if needed
4. Deploy

Note: For production, ensure your YOLOv8 models are properly configured and Python dependencies are installed on the Vercel environment.

## Troubleshooting

### Python Script Not Found
Ensure the `scripts` directory exists and contains the Python files.

### Models Not Loading
Check that model files are in the `models` directory with correct names:
- `best.pt` for Aadhaar
- `Pan_best.pt` for PAN
- `DL_best.pt` for Driving License

### OCR Not Working
Install EasyOCR: `pip install easyocr`

## Next Steps

1. Replace mock data with actual YOLOv8 model predictions
2. Implement proper image preprocessing and orientation correction
3. Add more document types
4. Implement user profile management
5. Add email notifications
6. Setup database for persistent storage
