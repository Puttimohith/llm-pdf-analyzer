#!/usr/bin/env python3
"""
Test script for the document analysis functionality
Run this to verify the rule-based analysis works correctly
"""

import sys
import os
sys.path.append('backend')

from backend.main import analyze_document_with_llm

def test_contract_analysis():
    """Test contract document analysis"""
    print("Testing Contract Analysis...")
    
    contract_text = """
    SERVICE AGREEMENT
    
    This agreement is made between John Smith (Client) and ABC Company (Service Provider).
    
    Terms and Conditions:
    1. The service provider will deliver services as specified
    2. Payment terms: Net 30 days
    3. This agreement is effective as of January 1, 2024
    
    Client Signature: _________________    Provider Signature: _________________
    """
    
    result = analyze_document_with_llm(contract_text)
    print(f"Document Type: {result['document_type']}")
    print(f"Confidence: {result['confidence']}")
    print(f"Missing Fields: {len([f for f in result['missing_fields'].values() if not f['found']])}")
    print(f"Critical Recommendations: {len(result['recommendations']['critical'])}")
    print()

def test_invoice_analysis():
    """Test invoice document analysis"""
    print("Testing Invoice Analysis...")
    
    invoice_text = """
    INVOICE #INV-2024-001
    
    Bill To: Jane Doe
    123 Main Street
    City, State 12345
    
    From: XYZ Services
    456 Business Ave
    City, State 67890
    
    Description: Web Development Services
    Amount: $2,500.00
    Tax (8%): $200.00
    Total: $2,700.00
    
    Due Date: February 15, 2024
    """
    
    result = analyze_document_with_llm(invoice_text)
    print(f"Document Type: {result['document_type']}")
    print(f"Confidence: {result['confidence']}")
    print(f"Missing Fields: {len([f for f in result['missing_fields'].values() if not f['found']])}")
    print(f"Critical Recommendations: {len(result['recommendations']['critical'])}")
    print()

def test_report_analysis():
    """Test report document analysis"""
    print("Testing Report Analysis...")
    
    report_text = """
    QUARTERLY SALES REPORT
    
    Prepared by: Marketing Team
    Date: March 31, 2024
    
    Executive Summary:
    This report covers Q1 2024 sales performance across all regions.
    
    Key Findings:
    - Sales increased by 15% compared to Q4 2023
    - New product line contributed 30% of total revenue
    - Customer satisfaction scores improved to 4.8/5
    
    Conclusions:
    The quarter showed strong growth with positive customer feedback.
    Recommendations include expanding the new product line and increasing marketing investment.
    """
    
    result = analyze_document_with_llm(report_text)
    print(f"Document Type: {result['document_type']}")
    print(f"Confidence: {result['confidence']}")
    print(f"Missing Fields: {len([f for f in result['missing_fields'].values() if not f['found']])}")
    print(f"Critical Recommendations: {len(result['recommendations']['critical'])}")
    print()

if __name__ == "__main__":
    print("🧪 Testing Document Analysis System")
    print("=" * 50)
    
    test_contract_analysis()
    test_invoice_analysis()
    test_report_analysis()
    
    print("✅ All tests completed!")
    print("\nTo run the full application:")
    print("1. Backend: cd backend && python main.py")
    print("2. Frontend: cd frontend && npm start")
