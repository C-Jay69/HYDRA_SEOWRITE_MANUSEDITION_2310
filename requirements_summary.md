# HYDRASKRIPT Project Requirements Summary

## Core Concept
AI-powered web application for automated content generation with 100+ specialized tools, replicating and expanding Automateed.com functionality.

## Primary Features

### 1. AI eBook Generator (Core USP)
- Generate complete books of 90+ pages with images in single click
- AI Integration: GPT-4o for text, DALL-E for images
- Customization: Genre, tone, length (90-500 pages), complexity levels

### 2. Content Generation Categories (100+ tools)
- **eBook/Novel Tools**: Idea Generator, Title Creator, Outline Builder, Full Book Generator, Prologue/Epilogue Writer
- **Course Creation Tools**: Subniche Finder, Course Title Generator, Outline Builder, Quiz Creator, Lesson Plan Designer
- **Script Writing Tools**: Instagram, YouTube, Webinar, Wedding Speech, Video Storyboard
- **Marketing Tools**: Facebook Ads, LinkedIn Posts, Email Campaigns, Landing Pages, Ad Copy Variations
- **SEO Tools**: Keyword Research, Content Calendar, LSI/NLP Analyzer, XML Sitemap, On-page Optimization
- **Business Tools**: Proposal Generator, Financial Projections, Growth Strategy, NDA/Contract Drafter
- **Copywriting Frameworks**: 50+ frameworks (AIDA, PAS, BAB, FAB, PASTOR, etc.)

### 3. Writing Style System
- Custom style creator with unlimited character instructions
- AI-powered style refinement
- Style strength slider (20%-100%)
- Test sandbox with real-time preview
- Apply styles across ALL generators

### 4. Genre-Specific Book Creation
- **E-book**: 6x9", 75-150 pages, standard formatting
- **Novel**: 6x9", 100-250 pages, structured narrative
- **Kids Story Book**: 8x10", max 25 pages, Disney/Pixar/DreamWorks style imagery
- **Coloring Book**: 8x10", exactly 20 pages, black & white line art (Mandalas, Wildlife, Landmarks, Art, Underwater scenes)
- **Customizable blank notebooks**

### 5. Document Upload & Processing
- Accept TXT, DOCX, PDF (up to 25MB)
- Auto-structure into chapters with placeholders
- In-app editing studio with rich text controls
- Real-time preview

### 6. Audiobook Conversion
- Fish Audio API or ElevenLabs for TTS
- Adjustable voice and pacing options
- Multi-language support

## Technical Stack

### Frontend
- Next.js 14 / React
- Tailwind CSS
- Redux Toolkit
- Mobile-first responsive design

### Backend
- Node.js with Express
- WebSocket for real-time
- Bull for job queue processing

### Database & Storage
- MongoDB for document storage
- Redis for caching/sessions
- Supabase for auth
- AWS S3 for file storage

### AI Integration
- OpenAI API: GPT-4o for text
- DALL-E 3 for images
- Fish Audio / ElevenLabs for TTS
- Flux API for cover art
- Pinecone for vector embeddings

### Payment & Auth
- Stripe integration
- Supabase Auth
- Admin dashboard

## Color Scheme (MANDATORY)
- **#FF9900** - Primary text color
- **#0000FF** - Text highlights and CTAs
- **#FF00FF** - Secondary UI elements
- **#00FFFF** - Accent features
- **#D9D9D9** - Backgrounds and borders

## Performance Requirements
- Book generation: < 60 seconds for 90 pages
- Image generation: < 5 seconds per image
- Export processing: < 10 seconds any format
- Support 1000+ concurrent users
- 99.9% uptime

## Export Formats
- PDF, EPUB, DOCX
- Plagiarism report
- Copyright clearance certificate
- Style attribution documentation

## Content Protection
- Real-time plagiarism checking (Copyscape API)
- Originality scoring (0-100%)
- Auto-paraphrase flagged content
- Author style detection and warnings
- AI watermarking

## Monetization
- Tiered monthly pricing plans
- Lifetime plan option at $199.00
- Stripe payment portal
- Team collaboration tiers
- API access for enterprise

## Deliverables
1. Fully functional web app (frontend + backend)
2. Admin dashboard with credentials
3. User authentication system
4. Database for membership logins
5. All 100+ content generation tools
6. Style system functional across all tools
7. Multi-language support
8. In-app editing studio
9. Detailed deployment and user guide (written for 10th grader level)

## Implementation Phases
- **Phase 1**: Core Platform (Auth, Dashboard, eBook generator, Basic style system, Export)
- **Phase 2**: Full Feature Set (All 100+ tools, Advanced style trainer, Plagiarism protection, Team collaboration, API)
- **Phase 3**: Optimization (Performance, Analytics, A/B testing, Mobile apps, Browser extension)

## Success Criteria
- ✅ Generates 90+ page books with images
- ✅ 100+ working content tools
- ✅ Style system functional across all tools
- ✅ Export in PDF/EPUB/DOCX formats
- ✅ Responsive design works on all devices
- ✅ Colors match specification exactly

