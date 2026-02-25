import re
from io import BytesIO
from typing import Optional

import pdfplumber


class PDFExtractor:
    """Service for extracting and cleaning text from PDF files."""

    @staticmethod
    def extract_text(pdf_bytes: bytes) -> str:
        """
        Extract text content from a PDF file.
        
        Args:
            pdf_bytes: Raw bytes of the PDF file
            
        Returns:
            Extracted text as a string
            
        Raises:
            ValueError: If PDF cannot be processed
        """
        try:
            text_content = []
            
            with pdfplumber.open(BytesIO(pdf_bytes)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text_content.append(page_text)
            
            if not text_content:
                raise ValueError("No text content found in PDF")
            
            return "\n".join(text_content)
            
        except Exception as e:
            raise ValueError(f"Failed to extract text from PDF: {str(e)}")

    @staticmethod
    def clean_text(text: str) -> str:
        """
        Clean and normalize extracted text.
        
        Args:
            text: Raw extracted text
            
        Returns:
            Cleaned text
        """
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove special characters but keep essential punctuation
        text = re.sub(r'[^\w\s\.\,\-\+\#\@\/\(\)]', ' ', text)
        
        # Remove multiple spaces
        text = re.sub(r' +', ' ', text)
        
        return text.strip()

    @staticmethod
    def get_word_count(text: str) -> int:
        """Get word count of text."""
        return len(text.split())

    @staticmethod
    def extract_emails(text: str) -> list[str]:
        """Extract email addresses from text."""
        email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
        return re.findall(email_pattern, text)

    @staticmethod
    def extract_phone_numbers(text: str) -> list[str]:
        """Extract phone numbers from text."""
        phone_pattern = r'[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[(]?[0-9]{1,3}[)]?[-\s\.]?[0-9]{4,6}'
        return re.findall(phone_pattern, text)
