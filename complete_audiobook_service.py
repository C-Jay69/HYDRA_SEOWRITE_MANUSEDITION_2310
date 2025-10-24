"""
Complete Audiobook Service with Document Upload and Export
Handles full audiobook generation workflow from text/document to audio file
"""

import os
import logging
import aiofiles
import asyncio
from typing import Optional, Dict, Any, List
import tempfile
import hashlib
from pathlib import Path
import json

logger = logging.getLogger(__name__)

class CompleteAudiobookService:
    """
    Complete audiobook service with document processing and export
    """
    
    def __init__(self, audio_service, file_service):
        """
        Initialize with audio and file service dependencies
        
        Args:
            audio_service: Instance of AudioService for TTS
            file_service: Instance of FileService for document processing
        """
        self.audio_service = audio_service
        self.file_service = file_service
        self.output_dir = Path(os.environ.get('AUDIO_OUTPUT_DIR', '/app/audio_output'))
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.logger = logging.getLogger(__name__)
        
        # Voice options by language
        self.voice_options = {
            'en': {
                'narrator_male': {'name': 'Professional Male Narrator', 'gender': 'male', 'style': 'narrator'},
                'narrator_female': {'name': 'Professional Female Narrator', 'gender': 'female', 'style': 'narrator'},
                'casual_male': {'name': 'Casual Male Voice', 'gender': 'male', 'style': 'casual'},
                'casual_female': {'name': 'Casual Female Voice', 'gender': 'female', 'style': 'casual'},
                'dramatic_male': {'name': 'Dramatic Male Voice', 'gender': 'male', 'style': 'dramatic'},
                'dramatic_female': {'name': 'Dramatic Female Voice', 'gender': 'female', 'style': 'dramatic'}
            },
            'fr': {
                'narrator_male': {'name': 'Narrateur Masculin', 'gender': 'male', 'style': 'narrator'},
                'narrator_female': {'name': 'Narratrice Féminine', 'gender': 'female', 'style': 'narrator'}
            },
            'es': {
                'narrator_male': {'name': 'Narrador Masculino', 'gender': 'male', 'style': 'narrator'},
                'narrator_female': {'name': 'Narradora Femenina', 'gender': 'female', 'style': 'narrator'}
            },
            'zh': {
                'narrator_male': {'name': '男性旁白', 'gender': 'male', 'style': 'narrator'},
                'narrator_female': {'name': '女性旁白', 'gender': 'female', 'style': 'narrator'}
            },
            'hi': {
                'narrator_male': {'name': 'पुरुष कथावाचक', 'gender': 'male', 'style': 'narrator'},
                'narrator_female': {'name': 'महिला कथावाचक', 'gender': 'female', 'style': 'narrator'}
            },
            'ja': {
                'narrator_male': {'name': '男性ナレーター', 'gender': 'male', 'style': 'narrator'},
                'narrator_female': {'name': '女性ナレーター', 'gender': 'female', 'style': 'narrator'}
            }
        }
    
    def get_available_voices(self, language: str = 'en') -> Dict[str, Any]:
        """Get available voice options for a language"""
        return self.voice_options.get(language, self.voice_options['en'])
    
    async def process_document_for_audiobook(
        self,
        file_path: str,
        file_type: str
    ) -> Dict[str, Any]:
        """
        Process uploaded document and extract text for audiobook generation
        
        Args:
            file_path: Path to uploaded file
            file_type: Type of file (txt, pdf, docx)
        
        Returns:
            Dict with extracted text and metadata
        """
        try:
            self.logger.info(f"Processing document for audiobook: {file_path}")
            
            # Use file service to extract text
            if file_type == 'txt':
                async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
                    text = await f.read()
            elif file_type in ['pdf', 'docx']:
                # File service should handle this
                extraction_result = await self.file_service.extract_text(file_path, file_type)
                text = extraction_result.get('text', '')
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
            
            # Clean and prepare text
            text = text.strip()
            
            # Calculate metadata
            word_count = len(text.split())
            char_count = len(text)
            estimated_duration = word_count * 0.4  # Rough estimate: ~150 words per minute
            
            return {
                'success': True,
                'text': text,
                'word_count': word_count,
                'char_count': char_count,
                'estimated_duration_minutes': estimated_duration / 60,
                'file_type': file_type
            }
            
        except Exception as e:
            self.logger.error(f"Document processing failed: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    async def generate_audiobook_from_text(
        self,
        text: str,
        project_id: str,
        language: str = 'en',
        voice_id: str = 'narrator_male',
        speed: float = 1.0,
        title: str = "Audiobook",
        author: str = "Unknown",
        progress_callback = None
    ) -> Dict[str, Any]:
        """
        Generate complete audiobook from text with progress tracking
        
        Args:
            text: Full text content to convert
            project_id: Project identifier
            language: Target language code
            voice_id: Voice identifier
            speed: Speech speed (0.5 to 2.0)
            title: Audiobook title
            author: Author name
            progress_callback: Optional callback for progress updates
        
        Returns:
            Dict with audiobook file path, metadata, and download URL
        """
        try:
            self.logger.info(f"Starting audiobook generation: project={project_id}, language={language}, voice={voice_id}")
            
            if progress_callback:
                await progress_callback(5, "Preparing text for audio generation...")
            
            # Validate voice
            available_voices = self.get_available_voices(language)
            if voice_id not in available_voices:
                voice_id = 'narrator_male'  # Fallback to default
            
            voice_info = available_voices[voice_id]
            
            # Generate audiobook using audio service
            if progress_callback:
                await progress_callback(10, "Generating audio...")
            
            # Define progress callback for audio service
            async def audio_progress(message: str, percent: int):
                if progress_callback:
                    # Map audio progress to 10-90% range
                    mapped_progress = 10 + int(percent * 0.8)
                    await progress_callback(mapped_progress, message)
            
            audiobook_result = await self.audio_service.generate_audiobook(
                project_id=project_id,
                content=text,
                language=language,
                voice_style=voice_info['style'],
                speed=speed,
                progress_callback=audio_progress
            )
            
            if progress_callback:
                await progress_callback(90, "Finalizing audiobook...")
            
            # Create metadata file
            metadata = {
                'title': title,
                'author': author,
                'language': language,
                'voice': voice_info['name'],
                'voice_id': voice_id,
                'speed': speed,
                'duration_seconds': audiobook_result.get('total_duration', 0),
                'file_size_bytes': audiobook_result.get('total_size', 0),
                'word_count': len(text.split()),
                'generated_at': audiobook_result.get('generated_at', ''),
                'project_id': project_id
            }
            
            metadata_path = self.output_dir / f"{project_id}_metadata.json"
            async with aiofiles.open(metadata_path, 'w') as f:
                await f.write(json.dumps(metadata, indent=2))
            
            if progress_callback:
                await progress_callback(100, "Audiobook generation complete!")
            
            self.logger.info(f"Audiobook generation complete: {audiobook_result.get('output_file', 'N/A')}")
            
            return {
                'success': True,
                'audiobook_file': audiobook_result.get('output_file'),
                'download_url': audiobook_result.get('download_url'),
                'metadata': metadata,
                'duration_seconds': audiobook_result.get('total_duration', 0),
                'file_size_bytes': audiobook_result.get('total_size', 0)
            }
            
        except Exception as e:
            self.logger.error(f"Audiobook generation failed: {e}", exc_info=True)
            return {
                'success': False,
                'error': str(e)
            }
    
    async def generate_audiobook_from_document(
        self,
        file_path: str,
        file_type: str,
        project_id: str,
        language: str = 'en',
        voice_id: str = 'narrator_male',
        speed: float = 1.0,
        title: str = None,
        author: str = None,
        progress_callback = None
    ) -> Dict[str, Any]:
        """
        Complete workflow: Process document and generate audiobook
        
        Args:
            file_path: Path to uploaded document
            file_type: Document type (txt, pdf, docx)
            project_id: Project identifier
            language: Target language
            voice_id: Voice to use
            speed: Speech speed
            title: Audiobook title
            author: Author name
            progress_callback: Progress callback
        
        Returns:
            Dict with audiobook file and metadata
        """
        try:
            # Step 1: Process document
            if progress_callback:
                await progress_callback(5, "Processing document...")
            
            doc_result = await self.process_document_for_audiobook(file_path, file_type)
            
            if not doc_result['success']:
                return doc_result
            
            # Step 2: Generate audiobook
            if progress_callback:
                await progress_callback(15, "Generating audiobook...")
            
            # Use filename as title if not provided
            if not title:
                title = Path(file_path).stem
            
            if not author:
                author = "Unknown"
            
            audiobook_result = await self.generate_audiobook_from_text(
                text=doc_result['text'],
                project_id=project_id,
                language=language,
                voice_id=voice_id,
                speed=speed,
                title=title,
                author=author,
                progress_callback=progress_callback
            )
            
            # Add document info to result
            audiobook_result['document_info'] = {
                'word_count': doc_result['word_count'],
                'char_count': doc_result['char_count'],
                'file_type': doc_result['file_type']
            }
            
            return audiobook_result
            
        except Exception as e:
            self.logger.error(f"Document to audiobook conversion failed: {e}", exc_info=True)
            return {
                'success': False,
                'error': str(e)
            }
    
    async def get_audiobook_info(self, project_id: str) -> Dict[str, Any]:
        """Get information about a generated audiobook"""
        try:
            metadata_path = self.output_dir / f"{project_id}_metadata.json"
            
            if not metadata_path.exists():
                return {
                    'success': False,
                    'error': 'Audiobook not found'
                }
            
            async with aiofiles.open(metadata_path, 'r') as f:
                metadata = json.loads(await f.read())
            
            return {
                'success': True,
                'metadata': metadata
            }
            
        except Exception as e:
            self.logger.error(f"Failed to get audiobook info: {e}")
            return {
                'success': False,
                'error': str(e)
            }

