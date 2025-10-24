"""
Writing Style Learning API Endpoints
Add these to main_server.py after the audiobook endpoints
"""

# ============================================================================
# WRITING STYLE LEARNING ENDPOINTS
# ============================================================================

@api_router.post("/style/analyze")
@limiter.limit("10/minute")
async def analyze_writing_style(http_request: Request, request: Dict[str, Any], current_user = Depends(get_current_user)):
    """Analyze a writing sample to learn its style"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not style_learning_service:
        raise HTTPException(status_code=503, detail="Style learning service not available")
    
    try:
        text = request.get("text", "")
        author_name = request.get("author_name", "Unknown")
        
        if not text or len(text) < 500:
            raise HTTPException(status_code=400, detail="Text must be at least 500 characters")
        
        if not author_name:
            raise HTTPException(status_code=400, detail="Author name is required")
        
        # Analyze the style
        result = await style_learning_service.analyze_writing_sample(
            text=text,
            author_name=author_name
        )
        
        if not result['success']:
            raise HTTPException(status_code=500, detail=result.get('error', 'Style analysis failed'))
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Style analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"Style analysis failed: {str(e)}")

@api_router.post("/style/generate")
@limiter.limit("10/minute")
async def generate_with_style(http_request: Request, request: Dict[str, Any], current_user = Depends(get_current_user)):
    """Generate content using a learned or famous author style"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not style_learning_service:
        raise HTTPException(status_code=503, detail="Style learning service not available")
    
    try:
        prompt = request.get("prompt", "")
        style_id = request.get("style_id")
        famous_author = request.get("famous_author")
        target_length = int(request.get("target_length", 500))
        genre = request.get("genre", "fiction")
        
        if not prompt:
            raise HTTPException(status_code=400, detail="Prompt is required")
        
        if not style_id and not famous_author:
            raise HTTPException(status_code=400, detail="Either style_id or famous_author must be specified")
        
        # Generate content
        result = await style_learning_service.generate_with_style(
            prompt=prompt,
            style_id=style_id,
            famous_author=famous_author,
            target_length=target_length,
            genre=genre
        )
        
        if not result['success']:
            raise HTTPException(status_code=500, detail=result.get('error', 'Generation failed'))
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Style-based generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@api_router.get("/style/famous-authors")
async def get_famous_authors(current_user = Depends(get_current_user)):
    """Get list of available famous author styles"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not style_learning_service:
        raise HTTPException(status_code=503, detail="Style learning service not available")
    
    try:
        authors = style_learning_service.get_famous_authors()
        return {
            "success": True,
            "authors": authors
        }
    except Exception as e:
        logger.error(f"Failed to get famous authors: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve famous authors")

@api_router.get("/style/learned-styles")
async def get_learned_styles(current_user = Depends(get_current_user)):
    """Get list of learned style profiles"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not style_learning_service:
        raise HTTPException(status_code=503, detail="Style learning service not available")
    
    try:
        styles = await style_learning_service.list_learned_styles()
        return {
            "success": True,
            "styles": styles
        }
    except Exception as e:
        logger.error(f"Failed to get learned styles: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve learned styles")

@api_router.get("/style/profile/{style_id}")
async def get_style_profile(style_id: str, current_user = Depends(get_current_user)):
    """Get detailed information about a learned style"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not style_learning_service:
        raise HTTPException(status_code=503, detail="Style learning service not available")
    
    try:
        profile = await style_learning_service.get_style_profile(style_id)
        
        if not profile:
            raise HTTPException(status_code=404, detail="Style profile not found")
        
        return {
            "success": True,
            "profile": profile
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get style profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve style profile")

