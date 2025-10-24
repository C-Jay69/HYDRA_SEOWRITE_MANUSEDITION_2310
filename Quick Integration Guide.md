# Quick Integration Guide

This guide provides step-by-step instructions for integrating the new features into your HYDRASKRIPT application.

## Step 1: Add API Endpoints to Main Server

The audiobook and style learning endpoints need to be added to `main_server.py`. You have two options:

### Option A: Copy-Paste Method (Recommended for Quick Setup)

1. Open `backend/audiobook_endpoints.py`
2. Copy all the endpoint definitions (everything except the imports and comments at the top)
3. Paste them into `backend/main_server.py` after the existing AI generation endpoints (around line 850)

4. Open `backend/style_endpoints.py`
5. Copy all the endpoint definitions
6. Paste them into `backend/main_server.py` after the audiobook endpoints

### Option B: Import as Router (Recommended for Clean Code)

Create a new file `backend/routers/audiobook.py` and `backend/routers/style.py`, then import them in `main_server.py`:

```python
from routers import audiobook, style

app.include_router(audiobook.router, prefix="/api")
app.include_router(style.router, prefix="/api")
```

## Step 2: Add Frontend Routes

1. Open `frontend/src/App.js`

2. Import the new components:
```javascript
import AudiobookGenerator from './components/AudiobookGenerator';
import StyleLearning from './components/StyleLearning';
```

3. Add routes in your Router configuration:
```javascript
<Route path="/audiobook" element={<AudiobookGenerator />} />
<Route path="/style-learning" element={<StyleLearning />} />
```

4. Add navigation links to your menu/sidebar:
```javascript
<Link to="/audiobook">Audiobook Generator</Link>
<Link to="/style-learning">Style Learning</Link>
```

## Step 3: Database Migration (If Needed)

If the `image_metadata` column doesn't exist in your `projects` table, run this SQL:

```sql
ALTER TABLE projects ADD COLUMN image_metadata JSONB;
```

## Step 4: Install Missing Dependencies

### Backend
```bash
cd backend
pip install aiofiles fal-client
```

### Frontend
```bash
cd frontend
npm install react-dropzone
```

## Step 5: Set Environment Variables

Add these to your `backend/.env` file:

```
FAL_KEY=your_fal_api_key_here
FISH_AUDIO_API_KEY=your_fish_audio_api_key_here
AUDIO_OUTPUT_DIR=/app/audio_output
```

## Step 6: Test the Features

1. Start the backend server:
```bash
cd backend
uvicorn main_server:app --reload
```

2. Start the frontend:
```bash
cd frontend
npm start
```

3. Test each feature:
   - Generate a kids book to test image generation
   - Generate an audiobook from text
   - Analyze a writing sample and generate content with that style

## Troubleshooting

**Issue: "Service not available" errors**
- Check that all services are properly initialized in `main_server.py`
- Verify that all required files are in the `backend/services/` directory

**Issue: Frontend components not rendering**
- Check browser console for import errors
- Verify that all UI components from shadcn/ui are installed

**Issue: Images not generating**
- Verify that `FAL_KEY` is set correctly
- Check that the `/app/generated_images` directory exists and is writable

**Issue: Audiobooks not generating**
- Verify that `FISH_AUDIO_API_KEY` is set correctly
- Check that the `/app/audio_output` directory exists and is writable

## Need Help?

Refer to:
- `IMPLEMENTATION_SUMMARY.md` for detailed feature documentation
- `TESTING_PLAN.md` for testing procedures
- `DEPLOYMENT_GUIDE_V2.md` for full deployment instructions

