"""
Audiobook API Endpoints
Add these to main_server.py after the AI generation endpoints
"""

# ============================================================================
# AUDIOBOOK GENERATION ENDPOINTS
# ============================================================================

# Global storage for audiobook generation tasks
audiobook_tasks = {}

@api_router.post("/audiobook/generate")
@limiter.limit("5/minute")
async def generate_audiobook(http_request: Request, request: Dict[str, Any], background_tasks: BackgroundTasks, current_user = Depends(get_current_user)):
    """Generate audiobook from text or uploaded document"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not audiobook_service:
        raise HTTPException(status_code=503, detail="Audiobook service not available")
    
    try:
        text = request.get("text", "")
        title = request.get("title", "Untitled Audiobook")
        author = request.get("author", "Unknown")
        language = request.get("language", "en")
        voice_id = request.get("voice_id", "narrator_male")
        speed = float(request.get("speed", 1.0))
        
        if not text or len(text.strip()) < 100:
            raise HTTPException(status_code=400, detail="Text content must be at least 100 characters")
        
        # Create project ID for this audiobook
        project_id = str(uuid.uuid4())
        
        # Initialize task tracking
        audiobook_tasks[project_id] = {
            'status': 'processing',
            'progress': 0,
            'message': 'Starting audiobook generation...',
            'result': None,
            'error': None
        }
        
        # Start background generation
        background_tasks.add_task(
            generate_audiobook_background,
            project_id,
            text,
            title,
            author,
            language,
            voice_id,
            speed,
            current_user["id"]
        )
        
        return {
            "project_id": project_id,
            "status": "processing",
            "message": "Audiobook generation started"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Audiobook generation request failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to start audiobook generation: {str(e)}")

async def generate_audiobook_background(
    project_id: str,
    text: str,
    title: str,
    author: str,
    language: str,
    voice_id: str,
    speed: float,
    user_id: str
):
    """Background task for audiobook generation"""
    logger.info(f"🎙️ AUDIOBOOK GENERATION STARTED: project_id={project_id}, title={title}")
    
    try:
        # Define progress callback
        async def progress_callback(progress: int, message: str):
            audiobook_tasks[project_id] = {
                'status': 'processing',
                'progress': progress,
                'message': message,
                'result': None,
                'error': None
            }
        
        # Generate audiobook
        result = await audiobook_service.generate_audiobook_from_text(
            text=text,
            project_id=project_id,
            language=language,
            voice_id=voice_id,
            speed=speed,
            title=title,
            author=author,
            progress_callback=progress_callback
        )
        
        if result['success']:
            audiobook_tasks[project_id] = {
                'status': 'completed',
                'progress': 100,
                'message': 'Audiobook generation complete!',
                'result': result,
                'error': None
            }
            logger.info(f"✅ Audiobook generation complete: {project_id}")
        else:
            audiobook_tasks[project_id] = {
                'status': 'failed',
                'progress': 0,
                'message': result.get('error', 'Generation failed'),
                'result': None,
                'error': result.get('error')
            }
            logger.error(f"❌ Audiobook generation failed: {project_id}")
        
    except Exception as e:
        logger.error(f"Audiobook generation background task failed: {e}", exc_info=True)
        audiobook_tasks[project_id] = {
            'status': 'failed',
            'progress': 0,
            'message': f'Generation failed: {str(e)}',
            'result': None,
            'error': str(e)
        }

@api_router.get("/audiobook/progress/{project_id}")
async def get_audiobook_progress(project_id: str, current_user = Depends(get_current_user)):
    """Get audiobook generation progress"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if project_id not in audiobook_tasks:
        raise HTTPException(status_code=404, detail="Audiobook project not found")
    
    return audiobook_tasks[project_id]

@api_router.get("/audiobook/voices")
async def get_available_voices(language: str = "en", current_user = Depends(get_current_user)):
    """Get available voices for a language"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not audiobook_service:
        raise HTTPException(status_code=503, detail="Audiobook service not available")
    
    try:
        voices = audiobook_service.get_available_voices(language)
        return {
            "success": True,
            "language": language,
            "voices": voices
        }
    except Exception as e:
        logger.error(f"Failed to get voices: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve voices")

@api_router.post("/audiobook/upload-and-generate")
@limiter.limit("3/minute")
async def upload_document_and_generate_audiobook(
    http_request: Request,
    file: UploadFile = File(...),
    title: str = Form(None),
    author: str = Form(None),
    language: str = Form("en"),
    voice_id: str = Form("narrator_male"),
    speed: float = Form(1.0),
    current_user = Depends(get_current_user),
    background_tasks: BackgroundTasks = None
):
    """Upload document and generate audiobook in one step"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if not audiobook_service:
        raise HTTPException(status_code=503, detail="Audiobook service not available")
    
    try:
        # Validate file type
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in ['.txt', '.pdf', '.docx']:
            raise HTTPException(status_code=400, detail="Unsupported file type. Use TXT, PDF, or DOCX")
        
        # Save uploaded file temporarily
        temp_dir = Path(tempfile.gettempdir())
        temp_file_path = temp_dir / f"{uuid.uuid4()}{file_ext}"
        
        async with aiofiles.open(temp_file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # Create project ID
        project_id = str(uuid.uuid4())
        
        # Initialize task tracking
        audiobook_tasks[project_id] = {
            'status': 'processing',
            'progress': 0,
            'message': 'Processing document...',
            'result': None,
            'error': None
        }
        
        # Use filename as title if not provided
        if not title:
            title = os.path.splitext(file.filename)[0]
        
        # Start background processing
        background_tasks.add_task(
            generate_audiobook_from_document_background,
            project_id,
            str(temp_file_path),
            file_ext[1:],  # Remove the dot
            title,
            author or "Unknown",
            language,
            voice_id,
            speed,
            current_user["id"]
        )
        
        return {
            "project_id": project_id,
            "status": "processing",
            "message": "Document uploaded, audiobook generation started"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document upload and audiobook generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process document: {str(e)}")

async def generate_audiobook_from_document_background(
    project_id: str,
    file_path: str,
    file_type: str,
    title: str,
    author: str,
    language: str,
    voice_id: str,
    speed: float,
    user_id: str
):
    """Background task for document to audiobook conversion"""
    logger.info(f"🎙️ DOCUMENT TO AUDIOBOOK: project_id={project_id}, file_type={file_type}")
    
    try:
        # Define progress callback
        async def progress_callback(progress: int, message: str):
            audiobook_tasks[project_id] = {
                'status': 'processing',
                'progress': progress,
                'message': message,
                'result': None,
                'error': None
            }
        
        # Generate audiobook from document
        result = await audiobook_service.generate_audiobook_from_document(
            file_path=file_path,
            file_type=file_type,
            project_id=project_id,
            language=language,
            voice_id=voice_id,
            speed=speed,
            title=title,
            author=author,
            progress_callback=progress_callback
        )
        
        # Clean up temp file
        try:
            os.remove(file_path)
        except:
            pass
        
        if result['success']:
            audiobook_tasks[project_id] = {
                'status': 'completed',
                'progress': 100,
                'message': 'Audiobook generation complete!',
                'result': result,
                'error': None
            }
            logger.info(f"✅ Document to audiobook complete: {project_id}")
        else:
            audiobook_tasks[project_id] = {
                'status': 'failed',
                'progress': 0,
                'message': result.get('error', 'Generation failed'),
                'result': None,
                'error': result.get('error')
            }
            logger.error(f"❌ Document to audiobook failed: {project_id}")
        
    except Exception as e:
        logger.error(f"Document to audiobook background task failed: {e}", exc_info=True)
        audiobook_tasks[project_id] = {
            'status': 'failed',
            'progress': 0,
            'message': f'Generation failed: {str(e)}',
            'result': None,
            'error': str(e)
        }
        
        # Clean up temp file on error
        try:
            os.remove(file_path)
        except:
            pass

@api_router.get("/audiobook/download/{project_id}")
async def download_audiobook(project_id: str, current_user = Depends(get_current_user)):
    """Download generated audiobook file"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    if project_id not in audiobook_tasks:
        raise HTTPException(status_code=404, detail="Audiobook project not found")
    
    task = audiobook_tasks[project_id]
    
    if task['status'] != 'completed':
        raise HTTPException(status_code=400, detail="Audiobook not ready for download")
    
    if not task['result'] or not task['result'].get('audiobook_file'):
        raise HTTPException(status_code=404, detail="Audiobook file not found")
    
    file_path = task['result']['audiobook_file']
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Audiobook file not found on server")
    
    return FileResponse(
        path=file_path,
        media_type='audio/mpeg',
        filename=f"{task['result']['metadata']['title']}.mp3"
    )

