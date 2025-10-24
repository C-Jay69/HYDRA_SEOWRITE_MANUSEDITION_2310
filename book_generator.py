"""
Enhanced Book Generator with Page Count Support
This module handles intelligent book generation based on book type and page count requirements
"""

import logging
import asyncio
from typing import Dict, Any, Optional, List
import math

logger = logging.getLogger(__name__)

class PageCountBookGenerator:
    """
    Generates books with precise page count control
    Ensures AI generates content that matches specified page requirements
    """
    
    def __init__(self, ai_service):
        """
        Initialize with AI service dependency
        
        Args:
            ai_service: Instance of AIService for content generation
        """
        self.ai_service = ai_service
        self.logger = logging.getLogger(__name__)
    
    def calculate_chapter_breakdown(
        self, 
        total_pages: int, 
        words_per_page: int,
        book_type: str
    ) -> Dict[str, Any]:
        """
        Calculate optimal chapter breakdown based on page count
        
        Args:
            total_pages: Target page count for the book
            words_per_page: Average words per page for this book type
            book_type: Type of book (novel, novella, etc.)
        
        Returns:
            Dict with chapter breakdown details
        """
        total_words = total_pages * words_per_page
        
        # Chapter size varies by book type
        chapter_sizes = {
            "short_story": {"chapters": 3, "words_per_chapter": total_words // 3},
            "novella": {"chapters": 8, "words_per_chapter": total_words // 8},
            "novel": {"chapters": min(15, max(10, total_pages // 15)), "words_per_chapter": None},
            "epic_novel": {"chapters": min(25, max(15, total_pages // 20)), "words_per_chapter": None},
            "kids_story": {"chapters": min(10, max(5, total_pages // 3)), "words_per_chapter": total_words // max(5, total_pages // 3)},
            "ebook": {"chapters": min(12, max(8, total_pages // 10)), "words_per_chapter": None},
            "picture_book": {"chapters": total_pages, "words_per_chapter": 50},  # One "chapter" per page
            "coloring_book": {"chapters": total_pages, "words_per_chapter": 0}  # No text, just images
        }
        
        config = chapter_sizes.get(book_type, {"chapters": 12, "words_per_chapter": None})
        num_chapters = config["chapters"]
        
        if config["words_per_chapter"]:
            words_per_chapter = config["words_per_chapter"]
        else:
            words_per_chapter = total_words // num_chapters
        
        # Calculate pages per chapter
        pages_per_chapter = math.ceil(total_pages / num_chapters)
        
        return {
            "total_words": total_words,
            "total_pages": total_pages,
            "num_chapters": num_chapters,
            "words_per_chapter": words_per_chapter,
            "pages_per_chapter": pages_per_chapter,
            "words_per_page": words_per_page,
            "book_type": book_type
        }
    
    async def generate_book_with_page_count(
        self,
        prompt: str,
        book_type: str,
        target_page_count: int,
        words_per_page: int,
        writing_style: str = "engaging",
        genre: str = "fiction",
        progress_callback = None
    ) -> Dict[str, Any]:
        """
        Generate a complete book matching the specified page count
        
        Args:
            prompt: User's book prompt/idea
            book_type: Type of book to generate
            target_page_count: Target number of pages
            words_per_page: Words per page for this book type
            writing_style: Writing style to use
            genre: Book genre
            progress_callback: Optional callback for progress updates
        
        Returns:
            Dict containing generated content, metadata, and validation info
        """
        self.logger.info(
            f"Starting page-count-based book generation: "
            f"type={book_type}, pages={target_page_count}, wpp={words_per_page}"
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
                await progress_callback(5, f"Planning {breakdown['num_chapters']} chapters...")
            
            # Step 1: Generate book outline
            outline = await self._generate_outline(
                prompt, 
                breakdown, 
                writing_style, 
                genre
            )
            
            if progress_callback:
                await progress_callback(15, "Outline created, generating chapters...")
            
            # Step 2: Generate chapters iteratively
            chapters = []
            progress_per_chapter = 70 / breakdown['num_chapters']
            
            for i in range(breakdown['num_chapters']):
                chapter_num = i + 1
                
                self.logger.info(f"Generating chapter {chapter_num}/{breakdown['num_chapters']}")
                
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
                    current_progress = 15 + int((chapter_num) * progress_per_chapter)
                    await progress_callback(
                        current_progress, 
                        f"Generated chapter {chapter_num}/{breakdown['num_chapters']}"
                    )
            
            # Step 3: Assemble final book
            if progress_callback:
                await progress_callback(90, "Assembling final book...")
            
            full_content = self._assemble_book(
                title=prompt[:100],  # Use prompt as working title
                chapters=chapters,
                outline=outline
            )
            
            # Step 4: Validate page count
            actual_word_count = len(full_content.split())
            actual_page_count = actual_word_count // words_per_page
            page_count_accuracy = (actual_page_count / target_page_count) * 100
            
            self.logger.info(
                f"Book generation complete: "
                f"target={target_page_count} pages, "
                f"actual={actual_page_count} pages, "
                f"accuracy={page_count_accuracy:.1f}%"
            )
            
            if progress_callback:
                await progress_callback(100, "Book generation complete!")
            
            return {
                "success": True,
                "content": full_content,
                "metadata": {
                    "target_page_count": target_page_count,
                    "actual_page_count": actual_page_count,
                    "word_count": actual_word_count,
                    "words_per_page": words_per_page,
                    "num_chapters": breakdown['num_chapters'],
                    "page_count_accuracy": page_count_accuracy,
                    "book_type": book_type,
                    "writing_style": writing_style,
                    "genre": genre
                },
                "validation": {
                    "meets_requirements": 0.85 <= (page_count_accuracy / 100) <= 1.15,  # Within ±15%
                    "accuracy_percentage": page_count_accuracy
                }
            }
            
        except Exception as e:
            self.logger.error(f"Book generation failed: {e}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "content": None
            }
    
    async def _generate_outline(
        self,
        prompt: str,
        breakdown: Dict[str, Any],
        writing_style: str,
        genre: str
    ) -> str:
        """Generate book outline based on prompt and requirements"""
        
        outline_prompt = f"""Create a detailed outline for a {breakdown['book_type']} based on this prompt:

{prompt}

Requirements:
- {breakdown['num_chapters']} chapters
- Total length: {breakdown['total_words']} words ({breakdown['total_pages']} pages)
- Each chapter: approximately {breakdown['words_per_chapter']} words ({breakdown['pages_per_chapter']} pages)
- Writing style: {writing_style}
- Genre: {genre}

Provide:
1. Book title
2. Brief synopsis (2-3 sentences)
3. Chapter-by-chapter outline with:
   - Chapter number and title
   - Key events/topics
   - Target word count
   - Narrative arc position

Format as a structured outline that can guide chapter generation."""

        try:
            # Use the AI service to generate outline
            # Note: This assumes ai_service has a method for text generation
            if hasattr(self.ai_service, 'generate_text'):
                outline = await self.ai_service.generate_text(outline_prompt, max_tokens=2000)
            elif hasattr(self.ai_service, 'openai_client'):
                # Fallback to direct OpenAI call
                response = self.ai_service.openai_client.chat.completions.create(
                    model="gpt-4o",
                    messages=[
                        {"role": "system", "content": "You are an expert book planner and outline creator."},
                        {"role": "user", "content": outline_prompt}
                    ],
                    max_tokens=2000,
                    temperature=0.7
                )
                outline = response.choices[0].message.content
            else:
                # Basic fallback outline
                outline = f"Book Outline - {breakdown['num_chapters']} chapters, {breakdown['total_words']} words"
            
            return outline
            
        except Exception as e:
            self.logger.error(f"Outline generation failed: {e}")
            # Return basic outline as fallback
            return f"Book Outline\nChapters: {breakdown['num_chapters']}\nTotal Words: {breakdown['total_words']}"
    
    async def _generate_chapter(
        self,
        prompt: str,
        chapter_num: int,
        outline: str,
        target_words: int,
        writing_style: str,
        genre: str,
        previous_chapters: List[str]
    ) -> str:
        """Generate a single chapter with precise word count"""
        
        # Build context from previous chapters
        context = ""
        if previous_chapters:
            recent_context = previous_chapters[-2:]  # Last 2 chapters for context
            context = "\n\nPrevious chapters summary:\n" + "\n".join([
                f"Chapter {i+1} excerpt: {ch[:200]}..." 
                for i, ch in enumerate(recent_context, start=max(1, chapter_num-2))
            ])
        
        chapter_prompt = f"""Write Chapter {chapter_num} for a {genre} book based on this outline:

{outline}

Book prompt: {prompt}

{context}

Requirements:
- Chapter {chapter_num}
- Writing style: {writing_style}
- Target length: {target_words} words (IMPORTANT: aim for this word count)
- Maintain consistency with previous chapters
- Advance the plot/narrative
- Include vivid descriptions and engaging prose

Write the complete chapter now:"""

        try:
            # Use AI service to generate chapter
            if hasattr(self.ai_service, 'generate_text'):
                chapter = await self.ai_service.generate_text(
                    chapter_prompt, 
                    max_tokens=int(target_words * 1.5)  # Allow some buffer
                )
            elif hasattr(self.ai_service, 'openai_client'):
                response = self.ai_service.openai_client.chat.completions.create(
                    model="gpt-4o",
                    messages=[
                        {
                            "role": "system", 
                            "content": f"You are an expert {genre} writer with a {writing_style} style. "
                                      f"Write engaging chapters of exactly {target_words} words."
                        },
                        {"role": "user", "content": chapter_prompt}
                    ],
                    max_tokens=int(target_words * 1.5),
                    temperature=0.8
                )
                chapter = response.choices[0].message.content
            else:
                chapter = f"Chapter {chapter_num}\n\n[Content generation placeholder - {target_words} words]"
            
            # Validate and adjust word count if needed
            chapter_words = len(chapter.split())
            if abs(chapter_words - target_words) > target_words * 0.3:  # If off by more than 30%
                self.logger.warning(
                    f"Chapter {chapter_num} word count off target: "
                    f"got {chapter_words}, target {target_words}"
                )
            
            return f"\n\n# Chapter {chapter_num}\n\n{chapter}"
            
        except Exception as e:
            self.logger.error(f"Chapter {chapter_num} generation failed: {e}")
            return f"\n\n# Chapter {chapter_num}\n\n[Generation error: {str(e)}]"
    
    def _assemble_book(
        self,
        title: str,
        chapters: List[str],
        outline: str
    ) -> str:
        """Assemble all chapters into final book format"""
        
        # Clean up title
        clean_title = title.strip().replace('\n', ' ')
        if len(clean_title) > 100:
            clean_title = clean_title[:100] + "..."
        
        # Build book
        book_content = f"""# {clean_title}

---

{outline}

---

{"".join(chapters)}

---

**THE END**

---

*Generated by HYDRASKRIPT - AI-Powered Book Generation Platform*
"""
        
        return book_content
