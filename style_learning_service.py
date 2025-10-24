"""
Advanced Writing Style Learning Service
Analyzes writing samples and replicates author styles using AI
"""

import os
import logging
import asyncio
import aiofiles
from typing import Dict, Any, Optional, List
from pathlib import Path
import json
import hashlib

logger = logging.getLogger(__name__)

class StyleLearningService:
    """
    Service for analyzing and replicating writing styles from text samples
    """
    
    def __init__(self, ai_service):
        """
        Initialize with AI service dependency
        
        Args:
            ai_service: Instance of AIService for content generation
        """
        self.ai_service = ai_service
        self.logger = logging.getLogger(__name__)
        
        # Storage for learned styles
        self.styles_dir = Path("/app/learned_styles")
        self.styles_dir.mkdir(parents=True, exist_ok=True)
        
        # Pre-defined famous author styles
        self.famous_author_styles = {
            "stephen_king": {
                "name": "Stephen King",
                "characteristics": [
                    "Conversational and accessible tone",
                    "Vivid, visceral descriptions",
                    "Deep character psychology",
                    "Building tension through everyday situations",
                    "Mix of horror with human emotion",
                    "Long, detailed sentences mixed with short, punchy ones",
                    "Frequent use of pop culture references"
                ],
                "sample_patterns": "Direct address to reader, colloquial language, detailed backstories, slow-burn suspense"
            },
            "jk_rowling": {
                "name": "J.K. Rowling",
                "characteristics": [
                    "Rich world-building with intricate details",
                    "Whimsical and imaginative descriptions",
                    "Strong character development",
                    "Balance of humor and serious themes",
                    "Foreshadowing and plot layering",
                    "British English with formal yet accessible language",
                    "Descriptive passages that paint vivid scenes"
                ],
                "sample_patterns": "Magical realism, coming-of-age themes, detailed settings, character-driven plot"
            },
            "tom_clancy": {
                "name": "Tom Clancy",
                "characteristics": [
                    "Technical precision and detailed research",
                    "Military and geopolitical focus",
                    "Multiple plot threads and perspectives",
                    "Realistic dialogue with military jargon",
                    "Procedural descriptions of technology and tactics",
                    "Fast-paced action sequences",
                    "Patriotic and strategic themes"
                ],
                "sample_patterns": "Technical accuracy, military protocols, geopolitical context, strategic thinking"
            },
            "ernest_hemingway": {
                "name": "Ernest Hemingway",
                "characteristics": [
                    "Minimalist, sparse prose",
                    "Short, declarative sentences",
                    "'Iceberg theory' - subtext and implication",
                    "Focus on action and dialogue over description",
                    "Masculine, stoic tone",
                    "Concrete, specific details",
                    "Understated emotion"
                ],
                "sample_patterns": "Simple vocabulary, repetition for emphasis, omission of unnecessary words, showing vs telling"
            },
            "jane_austen": {
                "name": "Jane Austen",
                "characteristics": [
                    "Witty, ironic narrative voice",
                    "Social commentary and satire",
                    "Elegant, formal language",
                    "Free indirect discourse",
                    "Character-driven plots",
                    "Detailed social observations",
                    "Romantic but realistic"
                ],
                "sample_patterns": "Period-appropriate language, social hierarchies, marriage plots, moral lessons"
            },
            "agatha_christie": {
                "name": "Agatha Christie",
                "characteristics": [
                    "Intricate plotting and misdirection",
                    "Red herrings and clues",
                    "Clear, straightforward prose",
                    "Character-based mysteries",
                    "British settings and sensibilities",
                    "Dialogue-heavy scenes",
                    "Surprise endings"
                ],
                "sample_patterns": "Mystery structure, detective reasoning, multiple suspects, plot twists"
            }
        }
    
    async def analyze_writing_sample(
        self,
        text: str,
        author_name: str = "Unknown",
        style_id: str = None
    ) -> Dict[str, Any]:
        """
        Analyze a writing sample to extract style characteristics
        
        Args:
            text: Writing sample to analyze
            author_name: Name of the author (for reference)
            style_id: Optional ID for this style
        
        Returns:
            Dict with style analysis and characteristics
        """
        try:
            self.logger.info(f"Analyzing writing sample: {author_name}")
            
            # Generate unique style ID if not provided
            if not style_id:
                style_id = hashlib.md5(f"{author_name}_{text[:100]}".encode()).hexdigest()[:12]
            
            # Use AI to analyze the writing style
            analysis_prompt = f"""Analyze the following writing sample and identify its key stylistic characteristics.

Writing Sample:
{text[:3000]}  # Limit to first 3000 characters for analysis

Provide a detailed analysis covering:
1. Sentence structure and length patterns
2. Vocabulary level and word choice
3. Tone and voice
4. Use of literary devices
5. Pacing and rhythm
6. Dialogue style (if present)
7. Descriptive techniques
8. Point of view and narrative style
9. Unique quirks or patterns
10. Overall writing personality

Format your response as a structured analysis."""
            
            analysis = await self.ai_service.generate_content(
                prompt=analysis_prompt,
                system_prompt="You are an expert literary analyst specializing in writing style analysis. Provide detailed, specific observations.",
                max_tokens=2000
            )
            
            # Extract key characteristics using AI
            characteristics_prompt = f"""Based on this style analysis, extract 5-7 key characteristics that define this writing style:

{analysis}

Return ONLY a JSON array of characteristic strings, like:
["characteristic 1", "characteristic 2", ...]"""
            
            characteristics_json = await self.ai_service.generate_content(
                prompt=characteristics_prompt,
                system_prompt="You are a writing style expert. Extract key characteristics as a JSON array.",
                max_tokens=500
            )
            
            # Parse characteristics
            try:
                import json
                characteristics = json.loads(characteristics_json.strip())
            except:
                # Fallback if JSON parsing fails
                characteristics = [
                    line.strip().strip('"').strip("'").strip(',')
                    for line in characteristics_json.split('\n')
                    if line.strip() and not line.strip().startswith('[') and not line.strip().startswith(']')
                ][:7]
            
            # Calculate basic statistics
            word_count = len(text.split())
            sentence_count = text.count('.') + text.count('!') + text.count('?')
            avg_sentence_length = word_count / max(sentence_count, 1)
            
            # Create style profile
            style_profile = {
                'style_id': style_id,
                'author_name': author_name,
                'characteristics': characteristics,
                'analysis': analysis,
                'statistics': {
                    'sample_word_count': word_count,
                    'sample_sentence_count': sentence_count,
                    'avg_sentence_length': round(avg_sentence_length, 1)
                },
                'sample_excerpt': text[:500],
                'created_at': str(asyncio.get_event_loop().time())
            }
            
            # Save style profile
            style_file = self.styles_dir / f"{style_id}.json"
            async with aiofiles.open(style_file, 'w') as f:
                await f.write(json.dumps(style_profile, indent=2))
            
            self.logger.info(f"Style analysis complete: {style_id}")
            
            return {
                'success': True,
                'style_id': style_id,
                'author_name': author_name,
                'characteristics': characteristics,
                'analysis': analysis,
                'statistics': style_profile['statistics']
            }
            
        except Exception as e:
            self.logger.error(f"Style analysis failed: {e}", exc_info=True)
            return {
                'success': False,
                'error': str(e)
            }
    
    async def get_style_profile(self, style_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve a saved style profile"""
        try:
            style_file = self.styles_dir / f"{style_id}.json"
            
            if not style_file.exists():
                return None
            
            async with aiofiles.open(style_file, 'r') as f:
                profile = json.loads(await f.read())
            
            return profile
            
        except Exception as e:
            self.logger.error(f"Failed to load style profile: {e}")
            return None
    
    async def generate_with_style(
        self,
        prompt: str,
        style_id: str = None,
        famous_author: str = None,
        target_length: int = 500,
        genre: str = "fiction"
    ) -> Dict[str, Any]:
        """
        Generate content using a learned or famous author style
        
        Args:
            prompt: What to write about
            style_id: ID of learned style to use
            famous_author: Key of famous author style to use
            target_length: Target word count
            genre: Genre of content
        
        Returns:
            Dict with generated content
        """
        try:
            self.logger.info(f"Generating with style: style_id={style_id}, famous={famous_author}")
            
            # Get style information
            style_info = None
            author_name = "Unknown"
            
            if style_id:
                # Load learned style
                style_profile = await self.get_style_profile(style_id)
                if style_profile:
                    style_info = {
                        'characteristics': style_profile['characteristics'],
                        'analysis': style_profile['analysis'],
                        'sample': style_profile.get('sample_excerpt', '')
                    }
                    author_name = style_profile['author_name']
            elif famous_author and famous_author in self.famous_author_styles:
                # Use famous author style
                famous_style = self.famous_author_styles[famous_author]
                style_info = {
                    'characteristics': famous_style['characteristics'],
                    'analysis': famous_style['sample_patterns'],
                    'sample': ''
                }
                author_name = famous_style['name']
            
            if not style_info:
                raise ValueError("No valid style specified")
            
            # Build generation prompt
            system_prompt = f"""You are a master writer who can perfectly replicate the writing style of {author_name}.

STYLE CHARACTERISTICS:
{chr(10).join(f"- {char}" for char in style_info['characteristics'])}

STYLE ANALYSIS:
{style_info['analysis']}

{f"SAMPLE EXCERPT FOR REFERENCE:{chr(10)}{style_info['sample']}" if style_info['sample'] else ""}

Your task is to write in EXACTLY this style. Match:
- Sentence structure and length patterns
- Vocabulary and word choice
- Tone and voice
- Literary devices and techniques
- Pacing and rhythm
- All stylistic quirks and patterns

Write approximately {target_length} words in the {genre} genre."""
            
            # Generate content
            content = await self.ai_service.generate_content(
                prompt=f"Write about: {prompt}",
                system_prompt=system_prompt,
                max_tokens=min(4000, target_length * 3)
            )
            
            word_count = len(content.split())
            
            self.logger.info(f"Style-based generation complete: {word_count} words")
            
            return {
                'success': True,
                'content': content,
                'word_count': word_count,
                'style_used': {
                    'author_name': author_name,
                    'style_id': style_id,
                    'famous_author': famous_author
                }
            }
            
        except Exception as e:
            self.logger.error(f"Style-based generation failed: {e}", exc_info=True)
            return {
                'success': False,
                'error': str(e)
            }
    
    def get_famous_authors(self) -> Dict[str, Any]:
        """Get list of available famous author styles"""
        return {
            key: {
                'name': value['name'],
                'characteristics': value['characteristics'][:3]  # First 3 for preview
            }
            for key, value in self.famous_author_styles.items()
        }
    
    async def list_learned_styles(self) -> List[Dict[str, Any]]:
        """List all learned style profiles"""
        try:
            styles = []
            
            for style_file in self.styles_dir.glob("*.json"):
                async with aiofiles.open(style_file, 'r') as f:
                    profile = json.loads(await f.read())
                    styles.append({
                        'style_id': profile['style_id'],
                        'author_name': profile['author_name'],
                        'characteristics': profile['characteristics'][:3],  # Preview
                        'created_at': profile.get('created_at', '')
                    })
            
            return styles
            
        except Exception as e:
            self.logger.error(f"Failed to list learned styles: {e}")
            return []

