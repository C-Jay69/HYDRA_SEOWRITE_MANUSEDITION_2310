# HYDRASKRIPT Enhancement Plan
## Priority: Production-Ready Book Generation Feature

### Current State Analysis
- ✅ Basic book generation working
- ❌ Hardcoded story content (lines 509, 575 in main_server.py)
- ❌ Limited book types (only 4-5 types)
- ❌ No proper page count logic
- ❌ No rate limiting
- ❌ No export formats (only PDF mentioned)
- ❌ Database auth confusion
- ❌ No environment validation

### Phase 1: Critical Bug Fixes (IMMEDIATE)

#### 1.1 Remove Hardcoded Content
- Remove hardcoded story text from main_server.py
- Replace with proper AI generation calls
- Add fallback error handling instead

#### 1.2 Add Rate Limiting
- Install slowapi library
- Add rate limits to API endpoints
- Configure per-user and per-endpoint limits

#### 1.3 Environment Variable Validation
- Create config validation on startup
- List all required environment variables
- Provide clear error messages for missing vars

#### 1.4 Clean Up File Structure
- Remove duplicate files at root level
- Keep only Chaptercraft_new/ directory
- Update all import paths

### Phase 2: Book Type & Page Count Implementation (TOP PRIORITY)

#### 2.1 Define Book Types with Page Counts
According to requirements:
- **Short Story**: 15-50 pages (typical: 20-40)
- **Novella**: 50-120 pages (typical: 60-100)
- **Novel**: 90-500 pages (typical: 150-350)
- **Epic Novel**: 300-500+ pages (typical: 350-500)
- **Kids Story**: 15-30 pages with illustrations
- **E-Book/Guide**: 75-150 pages

#### 2.2 Implement Page Count Logic
- Update database schema to include book_type and page_count
- Create book type configuration with min/max pages
- Add validation for user-selected page counts
- Update AI service to generate content matching page requirements

#### 2.3 Ensure AI Respects Page Counts
- Calculate words per page (avg: 250-300 words)
- Break generation into chapters based on page count
- Add progress tracking per chapter
- Validate final output meets page requirements

### Phase 3: Export Formats

#### 3.1 PDF Export (enhance existing)
- Add proper formatting
- Include table of contents
- Add page numbers
- Professional layout

#### 3.2 DOCX Export (new)
- Use python-docx library
- Maintain formatting
- Include images
- Add metadata

#### 3.3 EPUB Export (new)
- Use ebooklib library
- Create proper EPUB structure
- Include cover image
- Add metadata and TOC

### Phase 4: Database & Security

#### 4.1 Database Configuration
- Clarify auth strategy (use PostgreSQL directly, not Supabase Auth)
- Add proper migrations
- Add indexes for performance
- Test all database operations

#### 4.2 Security Improvements
- Add input validation with Pydantic
- Sanitize all user inputs
- Add CSRF protection
- Implement proper session management
- Add API key rotation

### Phase 5: Production Readiness

#### 5.1 Logging
- Add structured logging
- Log levels for different environments
- Error tracking integration
- Performance monitoring

#### 5.2 Error Handling
- Comprehensive try-catch blocks
- User-friendly error messages
- Automatic retry logic for AI calls
- Graceful degradation

#### 5.3 Testing
- Unit tests for services
- Integration tests for API
- End-to-end tests
- Load testing

#### 5.4 Deployment
- Docker configuration
- Environment-specific configs
- CI/CD pipeline
- Deployment documentation

### Implementation Order
1. ✅ Audit complete
2. 🔄 Fix critical bugs (remove hardcoded content, add rate limiting)
3. 🔄 Implement book types with page count logic
4. ⏳ Add export formats (DOCX, EPUB)
5. ⏳ Improve error handling and logging
6. ⏳ Security hardening
7. ⏳ Testing and documentation
8. ⏳ Deployment configuration

### Success Criteria
- ✅ No hardcoded content in production code
- ✅ Users can select book type with clear page count ranges
- ✅ AI generates content matching specified page count (±10%)
- ✅ All export formats (PDF, DOCX, EPUB) working
- ✅ Rate limiting prevents abuse
- ✅ Clear error messages for all failures
- ✅ Production-ready deployment config
- ✅ All API endpoints tested and working

### Timeline
- Phase 1 (Critical Bugs): 1-2 days
- Phase 2 (Book Types): 2-3 days
- Phase 3 (Export Formats): 2-3 days
- Phase 4 (Database/Security): 1-2 days
- Phase 5 (Production Ready): 2-3 days
**Total: ~10-14 days**
