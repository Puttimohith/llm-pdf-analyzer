# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Set up API Key (Optional)
1. Copy `backend/env.example` to `backend/.env`
2. Add your Hugging Face API key: `HUGGINGFACE_API_KEY=your_key_here`
   - **Note**: The app works without any API key using rule-based analysis!

### 2. Start Backend
```bash
# Option 1: Use the batch file (Windows)
start_backend.bat

# Option 2: Manual setup
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
python main.py
```

### 3. Start Frontend
```bash
# Option 1: Use the batch file (Windows)
start_frontend.bat

# Option 2: Manual setup
cd frontend
npm install
npm start
```

### 4. Open Applicationcd pdf-llm-analyzer/frontend
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000

## 🧪 Test the Application

1. **Upload a PDF**: Drag and drop any PDF document
2. **Analyze**: Click "Analyze Document" to run AI analysis
3. **Review Results**: Check classification, missing fields, and recommendations

## 📁 Project Structure
```
pdf-llm-analyzer/
├── backend/           # FastAPI + SQLite
├── frontend/          # React + Tailwind
├── README.md         # Full documentation
└── QUICK_START.md    # This file
```

## 🔧 Troubleshooting

- **Import errors**: Make sure you've installed requirements.txt
- **CORS errors**: Ensure both servers are running
- **PDF errors**: Try a different PDF file
- **Analysis issues**: Rule-based analysis works best with text-heavy PDFs

## 📚 Full Documentation
See README.md for complete setup instructions and API documentation.
