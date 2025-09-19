# LLM Document Analyzer

A full-stack application that uses AI to analyze PDF documents, classify them, and identify missing fields with improvement recommendations.

## Features

- **Document Upload**: Upload PDF files through a drag-and-drop interface
- **Text Extraction**: Automatically extract text from PDF documents
- **AI Classification**: Classify documents as contracts, invoices, or reports using free rule-based analysis
- **Field Analysis**: Identify missing or incomplete required fields
- **Smart Recommendations**: Get actionable suggestions for document improvement
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLite**: Lightweight database for document storage
- **SQLAlchemy**: ORM for database operations
- **PyPDF**: PDF text extraction
- **Rule-based Analysis**: Free, local document analysis (no API key required)
- **Hugging Face API**: Optional enhanced AI analysis (free tier available)

### Frontend
- **React**: Modern JavaScript framework
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API calls

## Project Structure

```
pdf-llm-analyzer/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── env.example         # Environment variables template
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── App.js          # Main application component
│   │   └── index.js        # Application entry point
│   ├── package.json        # Node.js dependencies
│   └── tailwind.config.js  # Tailwind configuration
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 16+
- (Optional) Hugging Face API key for enhanced analysis

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Set up environment variables (optional):
   ```bash
   copy env.example .env
   ```
   Edit `.env` and add your Hugging Face API key (optional):
   ```
   HUGGINGFACE_API_KEY=your_huggingface_api_key_here
   ```
   **Note**: The application works without any API key using rule-based analysis!

6. Run the FastAPI server:
   ```bash
   python main.py
   ```
   The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:3000`

## Usage

1. **Upload a Document**: 
   - Drag and drop a PDF file or click to browse
   - The document will be processed and text extracted

2. **Analyze Document**:
   - Click "Analyze Document" to run AI analysis
   - View document classification and confidence score

3. **Review Results**:
   - Check field analysis for missing or incomplete fields
   - Review recommendations for document improvement
   - View extracted text for verification

## API Endpoints

### Upload Document
```
POST /upload
Content-Type: multipart/form-data
Body: PDF file
```

### Analyze Document
```
POST /analyze/{doc_id}
```

### Get Documents
```
GET /documents
```

### Get Specific Document
```
GET /documents/{doc_id}
```

## Document Types and Required Fields

### Contract
- party_1: First party name
- party_2: Second party name
- signature: Signature lines
- date: Contract date
- payment_terms: Payment terms and conditions

### Invoice
- invoice_number: Unique invoice number
- amount: Total amount due
- due_date: Payment due date
- tax: Tax amount
- bill_to: Billing address
- bill_from: Vendor information

### Report
- title: Report title
- author: Report author
- date: Report date
- summary: Executive summary
- conclusions: Key conclusions

## Example Commands

### Upload a document using curl:
```bash
curl -X POST "http://localhost:8000/upload" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@sample_contract.pdf"
```

### Analyze a document:
```bash
curl -X POST "http://localhost:8000/analyze/1"
```

## Configuration

### Environment Variables

- `HUGGINGFACE_API_KEY`: Your Hugging Face API key (optional - for enhanced analysis)

### Database

The application uses SQLite for data storage. The database file (`documents.db`) will be created automatically in the backend directory.

## Troubleshooting

### Common Issues

1. **PDF Upload Fails**: Ensure the file is a valid PDF and not corrupted
2. **CORS Errors**: Make sure both frontend and backend are running on the correct ports
3. **Analysis Fails**: Check if the PDF contains readable text (not scanned images)
4. **Low Confidence Scores**: This is normal for rule-based analysis - the system still provides useful insights

### Logs

- Backend logs are displayed in the terminal where you run `python main.py`
- Frontend logs are available in the browser console

## Development

### Adding New Document Types

1. Update the prompt in `analyze_document_with_llm()` function
2. Add new field requirements to the analysis logic
3. Update the frontend to display new document types

### Customizing Analysis

Modify the prompt in the `analyze_document_with_llm()` function to change how documents are analyzed and what fields are checked.

## License

This project is open source and available under the MIT License.
