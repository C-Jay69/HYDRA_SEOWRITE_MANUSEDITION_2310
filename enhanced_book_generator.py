"""
Enhanced Book Generator with Integrated Image Generation
Automatically generates and embeds images for kids books and coloring books
"""

import logging
import asyncio
from typing import Dict, Any, Optional, List
import math
import os
import requests
from pathlib import Path

logger = logging.getLogger(__name__)

class EnhancedBookGenerator:
    """
    Enhanced book generator that integrates image generation for visual book types
    """
    
    def __init__(self, ai_service, image_service):
        """
        Initialize with AI and Image service dependencies
        
        Args:
            ai_service: Instance of AIService for content generation
            image_service: Instance of ImageService for image generation
        """
        self.ai_service = ai_service
        self.image_service = image_service
        self.logger = logging.getLogger(__name__)
        
        # Create images directory
        self.images_dir = Path("/app/generated_images")
        self.images_dir.mkdir(parents=True, exist_ok=True)
    
    def calculate_chapter_breakdown(
        self, 
        total_pages: int, 
        words_per_page: int,
        book_type: str
    ) -> Dict[str, Any]:
        """
        Calculate optimal chapter breakdown based on page count and book type
        """
        total_words = total_pages * words_per_page
        
        # Chapter size varies by book type
        chapter_sizes = {
            "short_story": {"chapters": 3, "words_per_chapter": total_words // 3, "images_per_chapter": 0},
            "novella": {"chapters": 8, "words_per_chapter": total_words // 8, "images_per_chapter": 0},
            "novel": {"chapters": min(15, max(10, total_pages // 15)), "words_per_chapter": None, "images_per_chapter": 0},
            "epic_novel": {"chapters": min(25, max(15, total_pages // 20)), "words_per_chapter": None, "images_per_chapter": 0},
            "kids_story": {"chapters": min(10, max(5, total_pages // 3)), "words_per_chapter": total_words // max(5, total_pages // 3), "images_per_chapter": 1},
            "ebook": {"chapters": min(12, max(8, total_pages // 10)), "words_per_chapter": None, "images_per_chapter": 0},
            "picture_book": {"chapters": total_pages, "words_per_chapter": 50, "images_per_chapter": 1},
            "coloring_book": {"chapters": total_pages, "words_per_chapter": 0, "images_per_chapter": 1}
        }
        
        config = chapter_sizes.get(book_type, {"chapters": 12, "words_per_chapter": None, "images_per_chapter": 0})
        num_chapters = config["chapters"]
        images_per_chapter = config["images_per_chapter"]
        
        if config["words_per_chapter"]:
            words_per_chapter = config["words_per_chapter"]
        else:
            words_per_chapter = total_words // num_chapters if num_chapters > 0 else total_words
        
        # Calculate pages per chapter
        pages_per_chapter = math.ceil(total_pages / num_chapters) if num_chapters > 0 else total_pages
        
        return {
            "total_words": total_words,
            "total_pages": total_pages,
            "num_chapters": num_chapters,
            "words_per_chapter": words_per_chapter,
            "pages_per_chapter": pages_per_chapter,
            "words_per_page": words_per_page,
            "images_per_chapter": images_per_chapter,
            "book_type": book_type,
            "requires_images": images_per_chapter > 0
        }
    
    async def _download_image(self, image_url: str, filename: str) -> str:
        """Download image from URL and save locally"""
        try:
            response = requests.get(image_url, timeout=30)
            response.raise_for_status()
            
            filepath = self.images_dir / filename
            with open(filepath, 'wb') as f:
                f.write(response.content)
            
            self.logger.info(f"Downloaded image: {filename}")
            return str(filepath)
        except Exception as e:
            self.logger.error(f"Failed to download image {image_url}: {e}")
            return None
    
    async def _generate_scene_descriptions(
        self,
        prompt: str,
        num_scenes: int,
        book_type: str,
        genre: str
    ) -> List[str]:
        """Generate scene descriptions for image generation"""
        try:
            if book_type == "coloring_book":
                # For coloring books, generate subjects/themes
                system_prompt = f"""You are a coloring book designer. Generate {num_scenes} unique subjects/themes for coloring pages.
Each subject should be simple, clear, and appropriate for coloring.

Examples: "A friendly dragon", "Underwater coral reef", "Mandala with geometric patterns", "Forest animals gathering"

Return ONLY the subjects, one per line, numbered."""
            else:
                # For kids story/picture books, generate scene descriptions
                system_prompt = f"""You are a children's book illustrator. Based on the story prompt, generate {num_scenes} vivid scene descriptions for illustrations.
Each scene should be visual, engaging, and appropriate for children.

Story prompt: {prompt}

Return ONLY the scene descriptions, one per line, numbered."""
            
            response = await self.ai_service.generate_content(
                prompt=f"Generate {num_scenes} {'coloring page subjects' if book_type == 'coloring_book' else 'scene descriptions'}",
                system_prompt=system_prompt,
                max_tokens=1000
            )
            
            # Parse the response into individual scenes
            scenes = []
            for line in response.split('\n'):
                line = line.strip()
                # Remove numbering if present
                if line and len(line) > 3:
                    # Remove leading numbers and punctuation
                    cleaned = line.lstrip('0123456789.-) ')
                    if cleaned:
                        scenes.append(cleaned)
            
            # Ensure we have the right number of scenes
            if len(scenes) < num_scenes:
                # Pad with generic descriptions
                for i in range(len(scenes), num_scenes):
                    if book_type == "coloring_book":
                        scenes.append(f"Decorative pattern design {i+1}")
                    else:
                        scenes.append(f"Scene from the story, page {i+1}")
            
            return scenes[:num_scenes]
            
        except Exception as e:
            self.logger.error(f"Failed to generate scene descriptions: {e}")
            # Return generic descriptions as fallback
            if book_type == "coloring_book":
                return [f"Coloring page design {i+1}" for i in range(num_scenes)]
            else:
                return [f"Story illustration {i+1}" for i in range(num_scenes)]
    
    async def generate_book_with_images(
        self,
        prompt: str,
        book_type: str,
        target_page_count: int,
        words_per_page: int,
        writing_style: str = "engaging",
        genre: str = "fiction",
        image_style: str = "cartoon",
        project_id: str = None,
        progress_callback = None
    ) -> Dict[str, Any]:
        """
        Generate a complete book with integrated images for kids books and coloring books
        
        Args:
            prompt: User's book prompt/idea
            book_type: Type of book to generate
            target_page_count: Target number of pages
            words_per_page: Words per page for this book type
            writing_style: Writing style to use
            genre: Book genre
            image_style: Style for images (cartoon, watercolor, etc.)
            project_id: Project identifier for file naming
            progress_callback: Optional callback for progress updates
        
        Returns:
            Dict containing generated content, images, metadata, and validation info
        """
        self.logger.info(
            f"Starting enhanced book generation with images: "
            f"type={book_type}, pages={target_page_count}, image_style={image_style}"
        )
        
        try:
            # Calculate chapter breakdown
            breakdown = self.calculate_chapter_breakdown(
                target_page_count, 
                words_per_page, 
                book_type
            )
            
            self.logger.info(f"Chapter breakdown: {breakdown}")
            
            if progress_callback:
                await progress_callback(5, f"Planning {breakdown['num_chapters']} {'pages' if book_type in ['picture_book', 'coloring_book'] else 'chapters'}...")
            
            # Determine if we need to generate images
            requires_images = breakdown['requires_images']
            
            # Step 1: Generate text content (if needed)
            chapters = []
            images = []
            
            if book_type == "coloring_book":
                # Coloring books don't need text, just images
                if progress_callback:
                    await progress_callback(10, "Generating coloring page designs...")
                
                # Generate scene descriptions for coloring pages
                subjects = await self._generate_scene_descriptions(
                    prompt=prompt,
                    num_scenes=breakdown['num_chapters'],
                    book_type=book_type,
                    genre=genre
                )
                
                if progress_callback:
                    await progress_callback(20, f"Creating {len(subjects)} coloring pages...")
                
                # Generate coloring pages
                coloring_pages = await self.image_service.generate_coloring_pages(
                    subjects=subjects,
                    style=image_style
                )
                
                # Download images locally
                for i, page in enumerate(coloring_pages):
                    if page['success'] and page['image_url']:
                        filename = f"{project_id}_coloring_page_{i+1}.png"
                        local_path = await self._download_image(page['image_url'], filename)
                        
                        images.append({
                            'page_number': page['page_number'],
                            'subject': page['subject'],
                            'image_url': page['image_url'],
                            'local_path': local_path,
                            'style': page['style']
                        })
                        
                        # Create minimal chapter entry for coloring pages
                        chapters.append({
                            'chapter_number': i + 1,
                            'title': f"Page {i + 1}: {page['subject']}",
                            'content': "",  # No text content
                            'word_count': 0,
                            'image': {
                                'url': page['image_url'],
                                'local_path': local_path,
                                'subject': page['subject']
                            }
                        })
                    
                    if progress_callback:
                        progress = 20 + int((i / len(coloring_pages)) * 70)
                        await progress_callback(progress, f"Generated page {i+1}/{len(coloring_pages)}")
                
            elif book_type in ["kids_story", "picture_book"]:
                # Generate story content first
                if progress_callback:
                    await progress_callback(10, "Creating story outline...")
                
                # Generate outline
                outline = await self._generate_outline(
                    prompt, 
                    breakdown, 
                    writing_style, 
                    genre
                )
                
                if progress_callback:
                    await progress_callback(15, "Generating story pages...")
                
                # Generate chapters with content
                progress_per_chapter = 50 / breakdown['num_chapters']
                
                for i in range(breakdown['num_chapters']):
                    chapter_num = i + 1
                    
                    self.logger.info(f"Generating page {chapter_num}/{breakdown['num_chapters']}")
                    
                    chapter_content = await self._generate_chapter(
                        prompt=prompt,
                        chapter_num=chapter_num,
                        outline=outline,
                        target_words=breakdown['words_per_chapter'],
                        writing_style=writing_style,
                        genre=genre,
                        previous_chapters=chapters
                    )
                    
                    chapters.append(chapter_content)
                    
                    if progress_callback:
                        progress = 15 + int((chapter_num / breakdown['num_chapters']) * 50)
                        await progress_callback(progress, f"Generated page {chapter_num}/{breakdown['num_chapters']}")
                
                # Now generate scene descriptions based on the story
                if progress_callback:
                    await progress_callback(65, "Creating illustration descriptions...")
                
                # Extract key scenes from chapters for illustration
                scene_descriptions = []
                for chapter in chapters:
                    # Use the chapter content to create a scene description
                    scene_desc = await self._extract_scene_description(
                        chapter['content'],
                        chapter['title']
                    )
                    scene_descriptions.append(scene_desc)
                
                if progress_callback:
                    await progress_callback(70, f"Generating {len(scene_descriptions)} illustrations...")
                
                # Generate illustrations
                illustrations = await self.image_service.generate_kids_story_illustrations(
                    scenes=scene_descriptions,
                    style=image_style
                )
                
                # Download images and attach to chapters
                for i, illustration in enumerate(illustrations):
                    if illustration['success'] and illustration['image_url']:
                        filename = f"{project_id}_illustration_{i+1}.png"
                        local_path = await self._download_image(illustration['image_url'], filename)
                        
                        # Attach image to corresponding chapter
                        if i < len(chapters):
                            chapters[i]['image'] = {
                                'url': illustration['image_url'],
                                'local_path': local_path,
                                'scene_description': illustration['scene_description']
                            }
                        
                        images.append({
                            'chapter_number': i + 1,
                            'scene_description': illustration['scene_description'],
                            'image_url': illustration['image_url'],
                            'local_path': local_path,
                            'style': illustration['style']
                        })
                    
                    if progress_callback:
                        progress = 70 + int((i / len(illustrations)) * 25)
                        await progress_callback(progress, f"Generated illustration {i+1}/{len(illustrations)}")
            
            else:
                # Regular books without images - use standard generation
                if progress_callback:
                    await progress_callback(10, "Generating book content...")
                
                # This would call the standard book generation logic
                # For now, return a placeholder
                pass
            
            # Compile final result
            total_words = sum(ch.get('word_count', 0) for ch in chapters)
            actual_pages = math.ceil(total_words / words_per_page) if words_per_page > 0 else len(chapters)
            
            if progress_callback:
                await progress_callback(95, "Finalizing book...")
            
            result = {
                'success': True,
                'book_type': book_type,
                'target_pages': target_page_count,
                'actual_pages': actual_pages,
                'total_words': total_words,
                'chapters': chapters,
                'images': images,
                'image_count': len(images),
                'breakdown': breakdown,
                'metadata': {
                    'prompt': prompt,
                    'genre': genre,
                    'writing_style': writing_style,
                    'image_style': image_style,
                    'words_per_page': words_per_page
                }
            }
            
            if progress_callback:
                await progress_callback(100, "Book generation complete!")
            
            self.logger.info(f"Book generation complete: {actual_pages} pages, {len(images)} images")
            
            return result
            
        except Exception as e:
            self.logger.error(f"Enhanced book generation failed: {e}", exc_info=True)
            raise Exception(f"Failed to generate book with images: {str(e)}")
    
    async def _generate_outline(self, prompt: str, breakdown: Dict, writing_style: str, genre: str) -> str:
        """Generate book outline"""
        try:
            system_prompt = f"""You are a professional {genre} writer. Create a detailed outline for a {breakdown['book_type']}.
The book should be approximately {breakdown['num_chapters']} chapters long.

Writing style: {writing_style}
User's idea: {prompt}

Create a compelling outline with chapter titles and brief descriptions."""
            
            outline = await self.ai_service.generate_content(
                prompt=f"Create an outline for: {prompt}",
                system_prompt=system_prompt,
                max_tokens=1500
            )
            
            return outline
        except Exception as e:
            self.logger.error(f"Outline generation failed: {e}")
            return f"Outline for {breakdown['num_chapters']} chapters based on: {prompt}"
    
    async def _generate_chapter(
        self,
        prompt: str,
        chapter_num: int,
        outline: str,
        target_words: int,
        writing_style: str,
        genre: str,
        previous_chapters: List[Dict]
    ) -> Dict[str, Any]:
        """Generate a single chapter"""
        try:
            # Build context from previous chapters
            context = ""
            if previous_chapters:
                recent_chapters = previous_chapters[-2:]  # Last 2 chapters for context
                context = "\n\n".join([f"Previous: {ch.get('title', '')}: {ch.get('content', '')[:200]}..." 
                                      for ch in recent_chapters])
            
            system_prompt = f"""You are a professional {genre} writer with a {writing_style} style.

Outline: {outline}

{context}

Write chapter {chapter_num}. Target length: approximately {target_words} words.
Make it engaging, well-written, and consistent with the outline and previous chapters."""
            
            content = await self.ai_service.generate_content(
                prompt=f"Write chapter {chapter_num}",
                system_prompt=system_prompt,
                max_tokens=min(4000, target_words * 2)
            )
            
            # Extract title if present
            lines = content.split('\n')
            title = f"Chapter {chapter_num}"
            chapter_content = content
            
            if lines and (lines[0].startswith('#') or lines[0].startswith('Chapter')):
                title = lines[0].strip('#').strip()
                chapter_content = '\n'.join(lines[1:]).strip()
            
            word_count = len(chapter_content.split())
            
            return {
                'chapter_number': chapter_num,
                'title': title,
                'content': chapter_content,
                'word_count': word_count
            }
            
        except Exception as e:
            self.logger.error(f"Chapter {chapter_num} generation failed: {e}")
            return {
                'chapter_number': chapter_num,
                'title': f"Chapter {chapter_num}",
                'content': f"[Content generation failed for chapter {chapter_num}]",
                'word_count': 0
            }
    
    async def _extract_scene_description(self, chapter_content: str, chapter_title: str) -> str:
        """Extract a visual scene description from chapter content for illustration"""
        try:
            # Take first 500 characters of content for context
            excerpt = chapter_content[:500]
            
            system_prompt = """You are a children's book illustrator. Based on the text excerpt, create a vivid, visual scene description suitable for illustration.
Focus on visual elements: characters, setting, actions, colors, mood.
Keep it child-friendly and engaging.
Return ONLY the scene description, no additional text."""
            
            scene = await self.ai_service.generate_content(
                prompt=f"Chapter: {chapter_title}\n\nExcerpt: {excerpt}\n\nCreate a scene description for illustration:",
                system_prompt=system_prompt,
                max_tokens=200
            )
            
            return scene.strip()
            
        except Exception as e:
            self.logger.error(f"Scene extraction failed: {e}")
            # Fallback to using chapter title
            return f"Illustration for {chapter_title}"

