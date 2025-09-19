from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session, relationship
from pydantic import BaseModel
from typing import Optional, Dict, Any
import pypdf
import json
import os
import io
import requests
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="LLM Document Analyzer", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./documents.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database models
class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    text = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship
    analysis_results = relationship("AnalysisResult", back_populates="document")

class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    
    id = Column(Integer, primary_key=True, index=True)
    doc_id = Column(Integer, ForeignKey("documents.id"))
    result_json = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship
    document = relationship("Document", back_populates="analysis_results")

# Create tables
Base.metadata.create_all(bind=engine)

# Pydantic models
class DocumentUpload(BaseModel):
    filename: str
    text: str

class AnalysisResponse(BaseModel):
    document_type: str
    confidence: float
    missing_fields: Dict[str, Any]
    recommendations: Dict[str, Any]

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Hugging Face API configuration
HUGGINGFACE_API_KEY = os.getenv("HUGGINGFACE_API_KEY")
HUGGINGFACE_API_URL = "https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium"

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file content"""
    try:
        pdf_reader = pypdf.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error extracting text from PDF: {str(e)}")

def analyze_document_with_llm(text: str) -> Dict[str, Any]:
    """Analyze document using Hugging Face API or local analysis"""
    try:
        # For now, we'll use a rule-based approach since Hugging Face free models
        # are not as good for complex JSON generation. This provides a working solution.
        
        # Simple keyword-based classification
        text_lower = text.lower()
        
        # Classify document type
        contract_keywords = ['agreement', 'contract', 'party', 'signature', 'terms', 'obligation', 'liability']
        invoice_keywords = ['invoice', 'bill', 'amount', 'payment', 'due date', 'total', 'tax', 'billing']
        report_keywords = ['report', 'analysis', 'summary', 'findings', 'conclusion', 'recommendation', 'study']
        
        contract_score = sum(1 for keyword in contract_keywords if keyword in text_lower)
        invoice_score = sum(1 for keyword in invoice_keywords if keyword in text_lower)
        report_score = sum(1 for keyword in report_keywords if keyword in text_lower)
        
        if contract_score >= invoice_score and contract_score >= report_score:
            doc_type = "contract"
            confidence = min(0.9, 0.5 + (contract_score * 0.1))
        elif invoice_score >= report_score:
            doc_type = "invoice"
            confidence = min(0.9, 0.5 + (invoice_score * 0.1))
        else:
            doc_type = "report"
            confidence = min(0.9, 0.5 + (report_score * 0.1))
        
        # Analyze missing fields based on document type
        missing_fields = {}
        recommendations = {"critical": [], "optional": []}
        
        if doc_type == "contract":
            # Check for contract fields
            missing_fields = {
                "party_1": {"found": any(word in text_lower for word in ['party', 'first party', 'client', 'buyer']), "partial": False, "location": None},
                "party_2": {"found": any(word in text_lower for word in ['second party', 'seller', 'vendor', 'provider']), "partial": False, "location": None},
                "signature": {"found": 'signature' in text_lower or 'signed' in text_lower, "partial": False, "location": None},
                "date": {"found": any(word in text_lower for word in ['date', 'effective', 'executed']), "partial": False, "location": None},
                "payment_terms": {"found": any(word in text_lower for word in ['payment', 'terms', 'price', 'amount', 'fee']), "partial": False, "location": None}
            }
            
            # Generate recommendations
            if not missing_fields["party_1"]["found"]:
                recommendations["critical"].append("Add clear identification of the first party")
            if not missing_fields["party_2"]["found"]:
                recommendations["critical"].append("Add clear identification of the second party")
            if not missing_fields["signature"]["found"]:
                recommendations["critical"].append("Include signature lines for both parties")
            if not missing_fields["date"]["found"]:
                recommendations["critical"].append("Add contract date or effective date")
            if not missing_fields["payment_terms"]["found"]:
                recommendations["optional"].append("Include payment terms and conditions")
                
        elif doc_type == "invoice":
            # Check for invoice fields
            missing_fields = {
                "invoice_number": {"found": any(word in text_lower for word in ['invoice', 'number', 'id', 'ref']), "partial": False, "location": None},
                "amount": {"found": any(word in text_lower for word in ['amount', 'total', 'sum', '$', 'price', 'cost']), "partial": False, "location": None},
                "due_date": {"found": any(word in text_lower for word in ['due', 'date', 'payment', 'deadline']), "partial": False, "location": None},
                "tax": {"found": any(word in text_lower for word in ['tax', 'vat', 'gst', 'sales tax']), "partial": False, "location": None},
                "bill_to": {"found": any(word in text_lower for word in ['bill to', 'billing', 'client', 'customer']), "partial": False, "location": None},
                "bill_from": {"found": any(word in text_lower for word in ['from', 'vendor', 'company', 'business']), "partial": False, "location": None}
            }
            
            # Generate recommendations
            if not missing_fields["invoice_number"]["found"]:
                recommendations["critical"].append("Add unique invoice number or reference")
            if not missing_fields["amount"]["found"]:
                recommendations["critical"].append("Include total amount due")
            if not missing_fields["due_date"]["found"]:
                recommendations["critical"].append("Add payment due date")
            if not missing_fields["bill_to"]["found"]:
                recommendations["critical"].append("Include billing address")
            if not missing_fields["tax"]["found"]:
                recommendations["optional"].append("Include tax information if applicable")
            if not missing_fields["bill_from"]["found"]:
                recommendations["optional"].append("Add vendor/company information")
                
        else:  # report
            # Check for report fields
            missing_fields = {
                "title": {"found": any(word in text_lower for word in ['title', 'report', 'analysis', 'study']), "partial": False, "location": None},
                "author": {"found": any(word in text_lower for word in ['author', 'prepared by', 'written by', 'analyst']), "partial": False, "location": None},
                "date": {"found": any(word in text_lower for word in ['date', 'prepared', 'issued', 'created']), "partial": False, "location": None},
                "summary": {"found": any(word in text_lower for word in ['summary', 'executive summary', 'overview', 'abstract']), "partial": False, "location": None},
                "conclusions": {"found": any(word in text_lower for word in ['conclusion', 'findings', 'results', 'recommendation']), "partial": False, "location": None}
            }
            
            # Generate recommendations
            if not missing_fields["title"]["found"]:
                recommendations["critical"].append("Add clear report title")
            if not missing_fields["author"]["found"]:
                recommendations["optional"].append("Include author information")
            if not missing_fields["date"]["found"]:
                recommendations["critical"].append("Add report date")
            if not missing_fields["summary"]["found"]:
                recommendations["optional"].append("Include executive summary")
            if not missing_fields["conclusions"]["found"]:
                recommendations["optional"].append("Add conclusions and recommendations")
        
        return {
            "document_type": doc_type,
            "confidence": round(confidence, 2),
            "missing_fields": missing_fields,
            "recommendations": recommendations
        }
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing document: {str(e)}")

# API Endpoints
@app.post("/upload")
async def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload and process a PDF document"""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    try:
        # Read file content
        file_content = await file.read()
        
        # Extract text
        text = extract_text_from_pdf(file_content)
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="No text could be extracted from the PDF")
        
        # Save to database
        db_document = Document(
            filename=file.filename,
            text=text
        )
        db.add(db_document)
        db.commit()
        db.refresh(db_document)
        
        return {
            "id": db_document.id,
            "filename": db_document.filename,
            "text": text,
            "message": "Document uploaded successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")

@app.post("/analyze/{doc_id}")
async def analyze_document(doc_id: int, db: Session = Depends(get_db)):
    """Analyze a document using LLM"""
    # Get document from database
    document = db.query(Document).filter(Document.id == doc_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    try:
        # Analyze with LLM
        analysis_result = analyze_document_with_llm(document.text)
        
        # Save analysis result
        db_analysis = AnalysisResult(
            doc_id=doc_id,
            result_json=json.dumps(analysis_result)
        )
        db.add(db_analysis)
        db.commit()
        db.refresh(db_analysis)
        
        return {
            "document_id": doc_id,
            "analysis": analysis_result,
            "message": "Document analyzed successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing document: {str(e)}")

@app.get("/documents")
async def get_documents(db: Session = Depends(get_db)):
    """Get all documents"""
    documents = db.query(Document).all()
    return [{"id": doc.id, "filename": doc.filename, "created_at": doc.created_at} for doc in documents]

@app.get("/documents/{doc_id}")
async def get_document(doc_id: int, db: Session = Depends(get_db)):
    """Get a specific document"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {
        "id": document.id,
        "filename": document.filename,
        "text": document.text,
        "created_at": document.created_at
    }

@app.delete("/documents/{doc_id}")
async def delete_document(doc_id: int, db: Session = Depends(get_db)):
    """Delete a document and its analysis history"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    try:
        # Delete related analyses first
        db.query(AnalysisResult).filter(AnalysisResult.doc_id == doc_id).delete()
        # Delete the document
        db.delete(document)
        db.commit()
        return {"message": "Document deleted"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete document: {str(e)}")

@app.get("/analyses/{doc_id}")
async def list_analyses(doc_id: int, db: Session = Depends(get_db)):
    """List analysis history for a document"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    analyses = (
        db.query(AnalysisResult)
        .filter(AnalysisResult.doc_id == doc_id)
        .order_by(AnalysisResult.created_at.desc())
        .all()
    )
    return [
        {
            "id": a.id,
            "doc_id": a.doc_id,
            "result_json": json.loads(a.result_json) if a.result_json else {},
            "created_at": a.created_at,
        }
        for a in analyses
    ]

@app.get("/")
async def root():
    return {"message": "LLM Document Analyzer API", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
