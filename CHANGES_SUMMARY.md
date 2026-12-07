# Portfolio & CMS Enhancements - Complete Changelog & Architecture Summary

This document provides a comprehensive, centralized record of all architecture improvements, bug fixes, UI/UX redesigns, and new features implemented across the Portfolio and CMS platform.

---

## 📑 Table of Contents
1. [Core Infrastructure & Environment](#1-core-infrastructure--environment)
2. [WYSIWYG Editor & Case Study Section Creator](#2-wysiwyg-editor--case-study-section-creator)
3. [Media Upload & Cloudinary Video Engine](#3-media-upload--cloudinary-video-engine)
4. [Responsive Gallery & Image Lightbox System](#4-responsive-gallery--image-lightbox-system)
5. [Portfolio Detail Public UX & Case Study Progress Bar](#5-portfolio-detail-public-ux--case-study-progress-bar)
6. [AI Service Upgrades (Opencode Go / Deepseek Flash)](#6-ai-service-upgrades-opencode-go--deepseek-flash)
7. [UI Cleanup & Portfolio Cards](#7-ui-cleanup--portfolio-cards)
8. [Testing & Build Tooling](#8-testing--build-tooling)
9. [Portfolio Creation Year & Archive Filter](#9-portfolio-creation-year--archive-filter)
10. [Unified Experience & Education Affiliation System](#10-unified-experience--education-affiliation-system)
11. [Direct Signed Cloudinary Video Upload (413 Fix)](#11-direct-signed-cloudinary-video-upload-413-fix)
12. [Homepage Hierarchy & UI Alignment](#12-homepage-hierarchy--ui-alignment)
13. [Portfolio Public Visibility & Draft Management](#13-portfolio-public-visibility--draft-management)
14. [Custom Technologies Input & Tokenization System](#14-custom-technologies-input--tokenization-system)
15. [WYSIWYG Expansion, Public Formatting & CV Upload](#15-wysiwyg-expansion-public-formatting--cv-upload)
16. [Blog & News Publication System](#16-blog--news-publication-system)
17. [Tech Tools Auto-Provisioning & Draft Privacy](#17-tech-tools-auto-provisioning--draft-privacy)
18. [TipTap Portfolio Embed Node & Modal Widget](#18-tiptap-portfolio-embed-node--modal-widget)
19. [Blog System Refinements & Portfolio Skills Full Migration](#19-blog-system-refinements--portfolio-skills-full-migration)
20. [Portfolio Embed Persistence & "My Works" Filter Redesign](#20-portfolio-embed-persistence--my-works-filter-redesign)
21. [Portfolio Filter Z-Index Elevation & Color Badge Synchronization](#21-portfolio-filter-z-index-elevation--color-badge-synchronization)
22. [Vercel Serverless Route Parity & Blog 404 Resolution](#22-vercel-serverless-route-parity--blog-404-resolution)
23. [Mobile Viewport Layout Containment & Blog Tag Filter Z-Index Elevation](#23-mobile-viewport-layout-containment--blog-tag-filter-z-index-elevation)
24. [Removal of All Static AI Keys & Client-Side Credential Isolation](#24-removal-of-all-static-ai-keys--client-side-credential-isolation)
25. [Editorial Portfolio Redesign & Modern Web Guidance Compliance](#25-editorial-portfolio-redesign--modern-web-guidance-compliance)
26. [View Transitions, Sticky Portfolio Detail, Swipe Carousel, Vibrant Footer, Greeting, GSAP & ISO Dates](#26-view-transitions-sticky-portfolio-detail-swipe-carousel-vibrant-footer-greeting-gsap--iso-dates)
27. [Contact Consolidation, Structure Cleanup, Experience/Education Tabs, Hover CTA & End-Date Sorting](#27-contact-consolidation-structure-cleanup-experienceeducation-tabs-hover-cta--end-date-sorting)
28. [Work Page Filter Overhaul, Grid/Table Switcher & Responsive Mobile Table/Filter Dialog](#28-work-page-filter-overhaul-gridtable-switcher--responsive-mobile-tablefilter-dialog)
29. [16:9 Portfolio Media, Hero Carousel All-Items/Toggletip, Code Block Fix & Blue Resume Pill](#29-169-portfolio-media-hero-carousel-all-itemstoggletip-code-block-fix--blue-resume-pill)
30. [Design System Inspirations, 6-Step Spec-Driven Work Process CRUD, CMS Light Theme & About Upload Fix](#30-design-system-inspirations-6-step-spec-driven-work-process-crud-cms-light-theme--about-upload-fix)
31. [Full Frontend CMS Connectivity, Social Links CRUD, Extended Site Copy & Brand-Blue Loading Screen](#31-full-frontend-cms-connectivity-social-links-crud-extended-site-copy--brand-blue-loading-screen)
32. [Database Connectivity Hardening, Vite API Proxy & iPhone Top/Bottom Browser Bar Fix](#32-database-connectivity-hardening-vite-api-proxy--iphone-topbottom-browser-bar-fix)
33. [Database Migration to LayerBase (DocumentDB 1.0.0) & CMS-Wide Error States](#33-database-migration-to-layerbase-documentdb-100--cms-wide-error-states)
34. [Database Loading Skeletons, Hidden Scrollbars & Vite Route/Vendor Code-Splitting](#34-database-loading-skeletons-hidden-scrollbars--vite-routevendor-code-splitting)
35. [GSAP Micro-Interactions, LayerBase SWR Caching & Cloudinary Asset Optimization](#35-gsap-micro-interactions-layerbase-swr-caching--cloudinary-asset-optimization)
36. [Preloader Progress Bar, Percentage Indicator & Editable Work Process Title](#36-preloader-progress-bar-percentage-indicator--editable-work-process-title)
37. [CMS JWT Expiration Hardening & Clean 401 Session Handling](#37-cms-jwt-expiration-hardening--clean-401-session-handling)
38. [Files Created, Modified, or Removed](#38-files-created-modified-or-removed)

---

## 1. Core Infrastructure & Environment

### Port 5001 & AirPlay Conflict Resolution
- **Issue**: macOS Monterey/Ventura/Sonoma uses port `5000` by default for the AirPlay Receiver daemon (`ControlCenter`), causing `EADDRINUSE` server crash on boot.
- **Resolution**:
  - Changed default server port from `5000` to `5001` across `.env`, `.env.example`, `server/index.js`, and `src/services/api.ts`.
  - Configured local MongoDB URI default to `mongodb://127.0.0.1:27017/portfolio`.

### CSS Pipeline Integration Fix
- **Issue**: `src/App.css` existed in the codebase but was never imported into `src/main.tsx` or `src/index.css`. Because Vite treeshakes unreferenced files, custom classes like `.gallery-zoom-badge`, `.portfolio-section-title`, and `.portfolio-gallery` were completely missing from the compiled stylesheet bundle.
- **Resolution**:
  - Added `import './App.css';` to `src/main.tsx` directly after `import './index.css';`.
  - Verified bundle size increase in `dist/assets/*.css` and confirmed all selectors are compiled.

---

## 2. WYSIWYG Editor & Case Study Section Creator

### TipTap Integration & Migration from Markdown Editor
- Replaced the legacy `@uiw/react-md-editor` with a rich **TipTap (ProseMirror)** WYSIWYG editor (`src/cms/components/WYSIWYGEditor.tsx`).
- Enabled formatting controls: H2, H3, Bold, Italic, Bullet List, Numbered List, Blockquote, Link, Single Media Upload, and Gallery Upload.

### "Create Section Title" Feature
- Added a dedicated toolbar dropdown (`📑 Section Title ▾`) allowing admins to insert standardized case study chapters or custom section titles.
- **5 Standard Chapters**:
  1. `1. Project Background & Context`
  2. `2. Development Process`
  3. `3. Implementation Details`
  4. `4. Team Structure & Roles`
  5. `5. Outcomes & Impact`
- Supports custom section titles with inline creation (`onKeyDown Enter`).
- Automatically wraps inserted headers with `<h2 class="portfolio-section-title">` followed by an active paragraph.

### List Formatting Bug Fix (`• List` and `1. List`)
- **Root Cause**: `useEffect([value, editor])` compared raw TipTap HTML against `migrateContentToHtml(value)`. Because entity decoding differed (`&amp;` vs `&`), the comparison evaluated to `false` on every keystroke, causing `setContent()` to re-run, reset focus, and collapse empty list elements (`<ul><li><p></p></li></ul>`). Furthermore, toolbar button clicks blurred the editor.
- **Fix**:
  - Added `lastEmittedHtmlRef` to bypass redundant `setContent` triggers for internal updates.
  - Added `onMouseDown={(e) => e.preventDefault()}` on all toolbar buttons to preserve text selection.
  - Added explicit CSS for `.ProseMirror ul`, `.ProseMirror ol`, `.ProseMirror li`, and `.ProseMirror li > p { margin: 0 !important; }`.

### "Edit Portfolio Item" Screen Redesign
- Redesigned `src/cms/pages/PortfolioManagement.tsx` into an asymmetric two-column workspace:
  - **Left Column (40% width)**: Core metadata (Title, Description, Category, Hero Image/Video URL, Cloudinary upload, Technologies, Roles, URL Link, Protected Password, Display Order).
  - **Right Column (60% width)**: Primary focus on rich **Project Details** with sticky header, quick AI Rewrite button, and word/character count.
  - Added global `⌘S` / `Ctrl+S` keyboard shortcut to save portfolio items.

---

## 3. Media Upload & Cloudinary Video Engine

### Custom Multer Cloudinary Storage Engine
- **Issue**: Multer v2 removed native support for `multer-storage-cloudinary`, throwing `TypeError: CloudinaryStorage is not a constructor`.
- **Fix**: Implemented a native `CloudinaryStorage` class in `server/config/cloudinary.js` implementing Multer's `_handleFile` and `_removeFile` protocols with stream error handling (`uploadStream.on('error', cb)`).

### Video Upload 500 Error Resolution
- **Root Cause**: Passing `allowed_formats` to `cloudinary.uploader.upload_stream` for video uploads caused Cloudinary to reject streams with `"An unknown file format not allowed"`, and synchronous `transformation: [{ width: 1920, ... }]` caused Cloudinary transcoding timeouts. Additionally, uncaught Multer errors triggered Express's default HTML 500 handler.
- **Fix**:
  - Removed `allowed_formats` and synchronous `transformation` from upload parameters in `portfolioVideoStorage` and `editorMediaStorage`.
  - Added strict `videoFileFilter` and `editorMediaFileFilter` in Multer checking file extensions (`.mp4`, `.webm`, `.mov`, `.mkv`, `.m4v`) and MIME types.
  - Dynamic URL optimization (`q_auto,f_auto,w_1920,c_limit`) is applied on delivery via `optimizeVideoUrl()` and `optimizeCloudinaryVideoUrl()`.
  - Wrapped Multer upload callbacks in `server/routes/upload.js` (`/portfolio-video`, `/editor-media`, `/editor-gallery`) to catch errors gracefully and return descriptive 400 JSON responses.

---

## 4. Responsive Gallery & Image Lightbox System

### Lightbox Preview Modal (`src/components/ImageLightboxModal.tsx`)
- Built an accessible full-screen image viewer:
  - Supports single image preview and multi-image gallery navigation (`‹ Prev` / `Next ›`).
  - Keyboard controls (`ArrowLeft`, `ArrowRight`, `Escape`).
  - Image counter (`1 / N`) and caption display.
  - Available inside the CMS editor and on public portfolio pages.

### Responsive Gallery Breakpoints
- **Mobile (`≤ 640px`)**: Horizontal touch/swipe carousel with CSS scroll snapping (`scroll-snap-type: x mandatory`), `85%` card width with next-card preview peek.
- **Tablet (`641px – 1024px`)**: 2-column CSS Grid (`grid-template-columns: repeat(2, minmax(0, 1fr))`).
- **Desktop (`> 1024px`)**: Custom per-item flex widths (`25%`, `33%`, `50%`, `75%`, `100%`) managed via the editor.

### "Click to View Image" Badge Display Rules
- **Desktop (`> 1024px`)**: Badge is hidden by default (`opacity: 0`). When the user's cursor hovers over the image, it fades in smoothly (`opacity: 1`).
- **Tablet & Mobile (`≤ 1024px`)**: Because touch devices lack hover, images are rendered with a darker filter (`filter: brightness(0.72) contrast(1.05)`), and the `"Click to view image"` badge is positioned in the center of the image (`top: 50%; left: 50%; transform: translate(-50%, -50%)`).

---

## 5. Portfolio Detail Public UX & Case Study Progress Bar

### Numbered Section Title Typography
- Updated `.portfolio-section-title` in `src/App.css` to match clean case-study styling:
  - Removed blue accent bar pseudo-element (`.portfolio-section-title::after`).
  - Added full-width subtle bottom divider (`border-bottom: 1px solid rgba(156, 163, 175, 0.3)`).
  - Clean font styling: `font-family: 'Sora'`, `font-size: 1.375rem`, `font-weight: 700`, `letter-spacing: -0.02em`.
  - Section spacing: `margin-top: 2.25rem`, `padding-bottom: 0.5rem`, `margin-bottom: 1rem`.

### Sticky Case Study Reading Progress Bar (`src/components/ScrollProgressBar.tsx`)
- Placed directly above the case study content (Option B):
  - Tracks reading progress percentage (`0%` to `100%`) using `requestAnimationFrame` for 60fps performance.
  - Dynamically displays the current active chapter title (e.g. `1. Project Background & Context`).
  - **Split-Screen Aware**: On desktop, tracks the right-hand scrollable container (`w-3/5 overflow-y-auto h-screen`). On mobile, tracks window scroll.
  - **Hidden Element Filtering**: Uses `h.offsetParent !== null` so hidden desktop layout elements in the DOM do not conflict with mobile/tablet tracking.

### Action Buttons Positioning & Visibility
- **Desktop View**: Moved "Visit Project" and "Back to Portfolio" buttons directly below the **Technologies Used** section (removed `mt-auto`).
- **Mobile View**: Fixed "Visit Project" button invisibility by replacing `btn btn-outline text-white` with `btn btn-info btn-lg gap-2 text-white shadow-md`.

---

## 6. AI Service Upgrades (Opencode Go / Deepseek Flash)

### Model & Token Upgrades
- Upgraded AI integration to Opencode Go using `deepseek-v4.1-flash` with token limits expanded to `8192`.
- Preserved environment variable names (`DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`) for backward compatibility.

### Standardized Case Study Output Prompts
- Updated `server/services/aiService.js` and `src/utils/aiHelpers.ts`:
  - Enforced exact 5-section chapter structure with bold inline field labels:
    - `## 1. Project Background & Context` (`**Target Users:**`, `**Objectives:**`)
    - `## 2. Development Process` (`**Technical Approach:**`, `**Key Challenges:**`)
    - `## 3. Implementation Details` (`**Core Features:**`, `**Technologies:**`, `**Notable Achievements:**`)
    - `## 4. Team Structure & Roles` (`**Project Team:**`)
    - `## 5. Outcomes & Impact` (`**Deliverables:**`, `**Key Improvements:**`, `**User Feedback:**`, `**Lessons Learned:**`)

---

## 7. UI Cleanup & Portfolio Cards

### Removed Custom Cursor Inverter
- Removed `CursorInverter.tsx`, `CursorToggle.tsx`, `CursorInverter.css`, and `PerformanceMonitor.ts` to restore native system cursor behavior.

### Portfolio Card Line Clamping & Overflow Badges
- Configured 2-line title clamping and 3-line description clamping.
- Limited role badges to 2 visible badges with a `+N more` badge showing a native tooltip for remaining roles.

---

## 8. Testing & Build Tooling

### TypeScript & Vitest Test Setup
- Fixed `Property 'toBeInTheDocument' does not exist on type 'Assertion'` by updating `tests/setup.ts` to import `@testing-library/jest-dom/vitest`.
- Included `"tests"` in `tsconfig.json`.
- Implemented comprehensive automated test suites covering:
  - WYSIWYG editor rendering, gallery insertion, list toggling, and section title creation.
  - Legacy markdown detection and HTML migration.
  - Cloudinary video optimization flags.
  - Lightbox modal interactions and keyboard navigation.
  - Case study scroll progress bar tracking.
- **Current Test Status**: 27 tests passing across 6 test suites (`npm test`).
- **Production Build**: 0 errors, building cleanly in ~1.5–1.7s with Vite.

---

## 9. Portfolio Creation Year & Archive Filter

### Project Year Field
- Added `year` field (4-digit string) to `server/models/Portfolio.js` and `server/routes/portfolio.js`.
- Added `Project Year (optional)` input to the admin CMS editor modal in `src/cms/pages/PortfolioManagement.tsx`.
- Displays `📅 {year}` badge in the admin card list, portfolio cards, and detail views.

### Archive Year Filter Bar
- Extracted unique years in descending order (`src/sections/portfolios/portfolio.tsx`).
- Added interactive Year filter badges alongside Roles and Technologies in the horizontal filter bar.
- Updated filter dependencies and wired `clearAllFilters` to reset selected year.
- Validated with unit tests in `tests/portfolio.test.tsx`.

---

## 10. Unified Experience & Education Affiliation System

### Unified Affiliation Dropdown
- Combined "Related Work Experience" and "Educational Background" selectors into a single dropdown in `src/cms/pages/PortfolioManagement.tsx`.
- Organized with `<optgroup label="💼 Work Experiences">` and `<optgroup label="🎓 Educational Background">`.
- Implemented mutual exclusivity state machine: selecting an education item explicitly clears experience fields, and vice versa. Selecting "None" clears all fields to `null`.
- Allows labeling university, bootcamp, freelance, and workplace projects.

### Public & Admin Badge Display
- **Card Image Overlay**: Dedicated badge slot on `src/sections/portfolios/portfoliocard.tsx` rendering `💼 {company}` or `🎓 {institution}`, dynamically offset below pinned badge (`${isPinned ? 'top-10' : 'top-2'}`).
- **Privacy Masking**: Hidden when `isPasswordProtected: true` until unlocked.
- **Detail View**: Displayed in both Mobile and Desktop Split-Screen headers in `src/pages/PortfolioDetail.tsx`.
- **Admin CMS**: Displayed in emerald badges `🎓 {institution}` in the card list.

---

## 11. Direct Signed Cloudinary Uploads for Video & Gallery (413 Fix)

### Issue & Resolution
- **Issue**: Vercel serverless request body size limit is 4.5 MB. Large video uploads proxied through `/api/upload/portfolio-video` and multi-file gallery/media uploads proxied through `/api/upload/editor-gallery` and `/api/upload/editor-media` failed with HTTP 413 (Payload Too Large).
- **Resolution**:
  - Implemented direct client-to-Cloudinary signed upload architecture via `GET /api/upload/signature` in `src/services/api.ts` for:
    - Portfolio videos (`uploadPortfolioVideo`)
    - Single editor media (`uploadEditorMedia`)
    - Multi-file gallery batches (`uploadEditorGallery`) using concurrent parallel uploads via `Promise.all()`
  - Added client-side size guards (25 MB per image, 100 MB per video) and upload progress tracking in `src/cms/pages/PortfolioManagement.tsx` and `src/cms/components/WYSIWYGEditor.tsx`.
  - Added unit tests in `tests/WYSIWYGEditor.test.tsx` verifying file size validation (27 tests passing across 6 suites).

---

## 12. Homepage Hierarchy & UI Alignment

### Section Order & Theme Tweaks
- Reordered homepage sections (`src/pages/Home.tsx`):
  Hero → About Me → Tools that I'm currently using → My Works → My Experiences → My Educational Background → Social Media Cards + Contact Form → Footer.
- Changed "My Works" section background color from `#CA8A03` to clean white `#FFFFFF`.
- Standardized educational background content card container width in `src/sections/education/education.tsx` to `w-96`, aligning with experience cards.

---

## 13. Portfolio Public Visibility & Draft Management

### Feature Overview
- **Admin Visibility Control**: Added a clear public visibility toggle inside the portfolio edit/create modal (`src/cms/pages/PortfolioManagement.tsx`). Admins can toggle between `"🌐 Visible on Public Website"` and `"🚫 Hidden from Public Website"` with explanatory microcopy.
- **Visual Status Badges**:
  - Modal Header: Displays dynamic badges `🌐 Public (Visible)` or `🚫 Hidden from Public`.
  - Admin Card List: Displays `🚫 Hidden` badge for unpublished items while keeping them accessible and editable for administrators.
  - Creation Defaults: Explicitly defaults `isPublished: true` for both manual creation and AI-assisted portfolio generation.
- **Airtight Public Exclusion**:
  - `src/cms/apiStorage.ts`: Updated `CMSStorage.getPortfolios(publishedOnly = false)` to pass `publishedOnly` parameter to `apiService.getPortfolios(publishedOnly)`.
  - `src/sections/portfolios/portfolio.tsx`: Calls `CMSStorage.getPortfolios(true)` and applies defensive filtering `item.isPublished !== false`. Filter extractions (`allTechs`, `allRoles`, `allYears`) strictly derive from published items to prevent metadata leakage.
  - `src/pages/PortfolioDetail.tsx`: Calls `CMSStorage.getPortfolios(true)` and checks `p.isPublished !== false`, gracefully redirecting direct URL access to the "Portfolio Not Found" fallback screen.
  - `server/routes/portfolio.js`: Query filter uses `{ isPublished: { $ne: false } }` when `published === 'true'` to preserve backward compatibility for legacy records.
- **Test Coverage**:
  - `tests/portfolio.test.tsx`: Verified unpublished items and their metadata tags (tech, role, year) are excluded from the public showcase.
  - `tests/PortfolioDetail.test.tsx`: Verified direct route access to an unpublished item renders "Portfolio Not Found" fallback and calls `CMSStorage.getPortfolios(true)`.

---

## 14. Custom Technologies Input & Tokenization System

### Defect & Resolution
- **Issue**: The comma-separated input field inside "Technologies Used" in `src/cms/pages/PortfolioManagement.tsx` was unresponsive:
  - No `+ Add` button or key event listeners (`Enter`, `,`), providing zero visual feedback or chip creation until form save.
  - Stale closure in `Cmd+S` keyboard shortcut listener permanently dropped any uncommitted text in `techInput`.
  - "Clear all" failed to clear `techInput`, causing cleared technologies to resurface upon saving.
  - Case-sensitive deduplication allowed duplicate tags (`React` vs `react`) without canonical catalog matching.
- **Resolution**:
  - Implemented and exported pure `normalizeAndDeduplicateTech` helper for whitespace trimming, case-insensitive catalog normalization against `availableTechTools`, and duplicate suppression.
  - Implemented `handleAddCustomTech` with functional state updater `setEditingItem(prev => ...)`.
  - Grouped the input with a `+ Add` button (`onMouseDown` preventDefault prevents focus blur race conditions) and attached `onKeyDown` intercepting `Enter` and `,`.
  - Added `techInputRef` to eliminate stale closure bugs in `handleSave` and `Cmd+S` / `Ctrl+S` shortcut listener.
  - Synchronized "Clear all", `handleEdit`, and `handleCancel` to reset `techInput` and `techInputRef.current`.
  - In `handleAIPortfolioGenerate`, merged `portfolio.customTech` directly into `newItem.tech` as visible chips upon generation.
  - Added full test suite in `tests/PortfolioManagement.test.tsx` verifying chip creation on button click, Enter, and comma, case normalization, pre-save flush, and Clear all sync (34 total tests passing).

---

## 15. WYSIWYG Expansion, Public View Formatting, and Cloudinary CV Upload

### Feature Overview
- **WYSIWYG Editor Expansion with Configurable Modes**:
  - Enhanced `src/cms/components/WYSIWYGEditor.tsx` with `enableSectionPresets?: boolean`, `enableGalleries?: boolean`, and `minHeight?: string`.
  - Bypassed case study chapter title rewrite (`standardizeSectionTitles`) when `enableSectionPresets` is `false`, ensuring non-portfolio content preserves natural headings without case study prefixes.
  - Replaced legacy textareas in:
    - Experience Management (`src/cms/pages/ExperienceManagement.tsx`) for role descriptions.
    - Education Management (`src/cms/pages/EducationManagement.tsx`) for coursework and achievement descriptions.
    - About Me Management (`src/cms/pages/AboutManagement.tsx`) for personal biographies.
  - Stripped HTML tags (`replace(/<[^>]*>/g, ' ')`) in card list summaries for clean plain-text previews.
- **Public View Rich Formatting & Valid DOM Hierarchy**:
  - Created `formatPublicDescription` in `src/utils/contentMigration.ts` to parse legacy plain-text and markdown with `marked` while leaving semantic HTML intact without case study mutations.
  - Replaced outer `<p>` wrappers in:
    - Experience Section (`src/sections/experience/experience.tsx`)
    - Education Cards (`src/sections/education/educationcard.tsx`)
    - About Me Section (`src/sections/aboutme/aboutme.tsx`)
    with `<div className="wysiwyg-content ...">`, preventing invalid DOM nesting (block elements inside `<p>`).
  - Added dedicated styling rules in `src/App.css` under `.wysiwyg-content` guaranteeing list bullet styling (`list-disc`), decimal numbers (`list-decimal`), left alignment, and proper paragraph margins.
- **Cloudinary CV Upload & Dynamic Navbar/About Link**:
  - Updated `About` schema in `server/models/About.js` and `server/routes/about.js` with `cvURL` (default `'/Valen-Jehaut.pdf'`) and `cvCloudinaryId` (default `null`). Replaced Cloudinary CV assets are deleted via `deleteImage(oldId, 'raw')`.
  - Implemented direct signed client-to-Cloudinary upload in `src/services/api.ts` (`uploadCV`) and `src/cms/apiStorage.ts` (`CMSStorage.uploadCV`) targeting `resource_type: 'raw'` and folder `portfolio-cms/cv`.
  - Added CV Management Card in `src/cms/pages/AboutManagement.tsx` with file picker, PDF MIME guard, 15MB limit, and reset button.
  - Dynamically bound `cvURL` to "Download CV" buttons in `src/sections/aboutme/aboutme.tsx` and `src/sections/nav/nav.tsx` (both desktop and mobile) with `target="_blank" rel="noopener noreferrer"`.
- **Test Coverage**:
  - `tests/publicFormatting.test.tsx`: 8 tests verifying list, paragraph, and legacy fallback rendering across all public sections.
  - `tests/AboutManagement.test.tsx`: 3 tests verifying CV display, upload trigger, state update, and PDF validation.
  - All 45 tests across 9 test files passing cleanly with 0 build errors.

---

## 16. Blog & News Publication System

- **Public Showcase & Archive System**:
  - Implemented multi-dimensional filter bar (`src/sections/blog/blog.tsx`) featuring Category pills (`All`, `Event`, `Personal`, `News`, `Tech`), Year pills, interactive Tags dropdown, and keyword search.
  - Developed responsive blog card (`src/sections/blog/blogcard.tsx`) with category badge, read time, date, excerpt, tags, and pinned indicators.
  - Created full archive page at `/blog` (`src/pages/BlogPage.tsx`) and reading view at `/blog/:id` (`src/pages/BlogDetail.tsx`).
  - Embedded homepage preview section (`#blog`) with 3-post limit and full archive link button between Portfolio and Experience.
  - Implemented delegated link handler on article content bodies to transition internal routes (`/portfolio/...`) smoothly via client-side routing.
- **Backend Architecture & Dual-Lookup Routing**:
  - Created Mongoose model `server/models/Blog.js` with indexed sparse `slug`, category enum, tags, cover image, read time, and pre-save year and kebab-case slug derivation.
  - Created RESTful routes `server/routes/blog.js` with dual lookup (`_id` or `slug` via `mongoose.Types.ObjectId.isValid`), published filter `{ isPublished: { $ne: false } }`, deterministic sorting (`{ isPinned: -1, date: -1, createdAt: -1 }`), and Cloudinary cover cleanup on delete.
  - Mounted routes under `/api/blog` in `server/index.js`.
- **Admin Dashboard**:
  - Created `src/cms/pages/BlogManagement.tsx` under protected route `/cms/blogs`.
  - Added TipTap WYSIWYG editor (`enableSectionPresets={false}`, `enablePortfolioEmbed={true}`), cover upload directly to Cloudinary (`blogs` folder), tags input, and pinned/published toggles.
  - Added "Blogs & News" navigation entry to `src/cms/components/CMSLayout.tsx`.

---

## 17. Tech Tools Auto-Provisioning & Draft Privacy

- **Atomic Auto-Sync**:
  - In `server/routes/portfolio.js`, implemented `syncUncatalogedSkills`: saving a portfolio item with custom comma-separated skills checks `TechTool` via case-insensitive regex. If absent, it atomically upserts the tool as draft (`isPublished: false`, `/placeholder-tech.svg`, `order: 0`) using `$setOnInsert`.
  - Client-side chip input in `PortfolioManagement.tsx` remains strictly local React state until the portfolio is explicitly saved, avoiding orphan drafts from uncommitted input.
  - On portfolio save, `PortfolioManagement.tsx` refreshes `availableTechTools` to synchronize newly provisioned tools.
- **Public Marquee Isolation**:
  - Updated `server/routes/techTools.js` to support `?published=true`, filtering by `{ isPublished: { $ne: false } }`.
  - Updated `src/sections/skills/skills.tsx` to query `CMSStorage.getTechTools(true)`. Draft tools are excluded from the public marquee.
  - Implemented `duplicateToFill` with compound React keys (`key={`${tool._id || tool.title}-${idx}`}`) to prevent duplicate key collisions and avoid visual marquee gaps.
  - Added `onError` fallback on `src/sections/skills/logocard.tsx` to prevent broken image badges.
- **CMS Draft Management**:
  - In `src/cms/pages/TechToolsManagement.tsx`, auto-provisioned draft tools are displayed with a `Draft (Placeholder)` badge.
  - Added `isPublished` toggle in the edit modal, allowing administrators to upload official icons, adjust titles, and publish tools to the public marquee.

---

## 18. TipTap Portfolio Embed Node & Modal Widget

- **Custom Node (`PortfolioEmbedNode`)**:
  - Implemented custom atomic block node in `src/cms/components/WYSIWYGEditor.tsx` with non-rendered attributes (`portfolioId`, `title`, `desc`, `imageURL`, `linkTo`, `tech`, `roles`, `year`, `affiliation`).
  - Explicitly registered `PortfolioEmbedNode` in `useEditor({ extensions: [...] })`, preserving embedded card tags during HTML parsing and serialization.
  - Semantic HTML serialization into `<div data-portfolio-embed="true" ...>` with card layout, thumbnail, case study badge, affiliation, and action button.
- **Interactive NodeView (`PortfolioEmbedNodeView`)**:
  - Wrapped root in `<NodeViewWrapper>` from `@tiptap/react` to maintain DOM cursor tracking and avoid orphan nodes.
  - Floating dark action bar with attached title and `✕ Remove` button invoking `deleteNode()`.
  - Card preview button with `e.preventDefault()` to prevent accidental navigation while editing CMS content.
- **Modal Selector (`PortfolioSelectModal`)**:
  - Added "💼 Attach Portfolio" toolbar button with `onMouseDown={(e) => e.preventDefault()}` to preserve ProseMirror editor focus.
  - Searchable modal with live title/description/tech query, project thumbnails, and instant insertion into editor cursor position.

---

## 19. Blog System Refinements & Portfolio Skills Full Migration

### Dynamic Blog Category Omission & Reset
- In `src/sections/blog/blog.tsx`, category pills are dynamically filtered so categories with 0 published items are omitted from the filter bar.
- Added auto-reset `useEffect` to defensively reset `selectedCategory` to `'All'` if the currently selected category has 0 posts.

### Homepage Blog Decoupling & Section Suppression
- Decoupled homepage mode (`limit={3}`) from archive mode:
  - When `limit` is present, the filter bar and search box are completely suppressed.
  - Renders latest blogs grid up to `limit` and an explicit "See More Blogs" CTA button linking to `/blogs` (`btn btn-outline btn-info btn-sm sm:btn-md`).
  - If 0 published blogs exist, the entire `#blog` section returns `null` and is omitted from the DOM without layout disruption.
- In `src/pages/Home.tsx`, simplified structure by rendering `<BlogSection limit={3} />` directly, aligning with `ExperienceSection` and `EducationSection`.

### Canonical `/blogs` Routing & Breadcrumbs
- In `src/App.tsx`, registered canonical `/blogs` route and redirected `/blog` to `/blogs` via `<Navigate to="/blogs" replace />`.
- Supported dual reading routes `/blogs/:id` and `/blog/:id`.
- Standardized links across `src/sections/blog/blogcard.tsx`, `src/pages/BlogDetail.tsx`, and `src/sections/nav/nav.tsx`.

### Portfolio Select Modal Overflow & Hidden Filtering
- In `PortfolioSelectModal` (`src/cms/components/WYSIWYGEditor.tsx`):
  - Strictly filtered out uncataloged / hidden portfolios (`p.isPublished !== false`).
  - Fixed flexbox scrolling overflow by setting `shrink-0` on headers and `min-h-0 flex-1 overflow-y-auto overscroll-contain` on the container, allowing all portfolios to scroll without being clamped.
  - Displayed dynamic portfolio count in modal title: `Attach Portfolio Case Study ({count} available)`.

### Existing Portfolio Skills Migration & Auto-Sync
- Created `server/utils/skillMigration.js` with case-insensitive `Set` deduplication and atomic `TechTool.bulkWrite` (`updateOne` with `$setOnInsert` and `upsert: true`).
- Hooked automatic, non-blocking scan upon MongoDB connection in `server/index.js`.
- Created standalone CLI migration tool `server/scripts/syncExistingPortfolioSkills.js`.
- Added manual sync button "Sync Skills from Portfolios" in `src/cms/pages/TechToolsManagement.tsx` backed by `POST /api/tech-tools/sync-from-portfolios`.

---

## 20. Portfolio Embed Persistence & "My Works" Filter Redesign

### TipTap PortfolioEmbedNode Serialization Fix & White Button Text
- **Attribute Persistence**: In `src/cms/components/WYSIWYGEditor.tsx`, removed `rendered: false` from `PortfolioEmbedNode.addAttributes()`. In `renderHTML({ node, HTMLAttributes })`, read defensively from `node?.attrs || HTMLAttributes` and merged into the outer `div`, preserving valid JSON array serialization for `tech` and `roles`. Fixed the bug where attached case study cards reverted to `"Untitled Project"` after save.
- **Trailing Paragraph Flow**: Added trailing paragraph insertion in `PortfolioSelectModal.onSelect` so authors can click and type below newly embedded atom cards.
- **White Action Button**:
  - Added `.portfolio-embed-card` directly to `PortfolioEmbedNodeView` in `WYSIWYGEditor.tsx`.
  - Added `text-white !text-white !no-underline` to the anchor button in both the React NodeView and serialized HTML.
  - Added scoped CSS rule in `src/App.css` (`.portfolio-embed-card a.btn, [data-portfolio-embed] a.btn { color: #ffffff !important; text-decoration: none !important; }`) to neutralize `.ProseMirror a` and `@tailwindcss/typography` specificity cascades.

### "My Works" Multi-Dimensional Filter Redesign
- **Partitioned Two-Row Layout**: Redesigned the filter bar in `src/sections/portfolios/portfolio.tsx` matching the clean Blog filter pattern:
  - **Row 1**: Role pill buttons (`All`, `UI/UX`, `Web Developer`, `WordPress Developer`) with `btn-primary` active states and neutral count badges, alongside a real-time keyword search input (`🔍 Search projects and technologies...`).
  - **Divider**: Separator line (`border-t border-base-300/60`).
  - **Row 2**: Year pills (`All`, `2024`, etc.), Technology filter dropdown (`Filter by Tech (${count})`), selected technology tags with remove buttons, and an active `✕ Clear All` button.
  - **Results Summary**: Centered `"Showing X of Y projects"` summary.
- **Null-Safe Multi-Field Keyword Search**: Added real-time filtering across project title, description, and technologies.
- **Friendly Empty State**: When 0 projects match, renders a centered message with a "Reset Filters" action button calling `clearAllFilters`.
- **Homepage Protection**: Retained `{!limit && ...}` guard so `<Portfolio limit={3} />` on the homepage remains completely clean.

---

## 21. Portfolio Filter Z-Index Elevation & Color Badge Synchronization

### Stacking Context Elevation (Dropdown Below Card Fix)
- **Problem**: The technology filter dropdown (`portfolio-tech-menu` with `z-50`) rendered visually underneath adjacent portfolio cards when expanded, due to portfolio cards having `relative` position, `z-10` badges (e.g. affiliation, pinned), and transform transitions (`hover:scale-105`) while the filter container was statically positioned.
- **Resolution**:
  - Assigned `relative z-30` to `.portfolio-filter` and its inner card container (`bg-base-200/60`).
  - Assigned `relative inline-block z-40` to the dropdown anchor button container.
  - Assigned `relative z-10` to the portfolio project card grid container below.
  - This establishes an immutable parent stacking context where all dropdown menus float above card elements and badges.

### Year Pill Selection Color (`#00BAFE`)
- Updated the selected year pill (both `'All'` and individual years) to use the brand cyan color `#00BAFE`:
  `bg-[#00BAFE] text-white border-[#00BAFE] hover:bg-[#00BAFE]/90 font-semibold shadow-sm`.
- Retained clean unselected state (`btn-ghost hover:bg-base-300`).

### Role Tab Badge Color Synchronization
- **Role Badge Mapping**: Integrated `ROLE_COLOR_STYLES` dictionary mapping each role's CMS badge color (`primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error`, `neutral`) to DaisyUI button styles.
- **Outline & Fill Dynamics**:
  - Inactive role tabs render as outlines matching their CMS badge color (e.g. `btn-outline btn-secondary`, `btn-outline btn-accent`, `border-[#00BAFE] text-[#00BAFE]`).
  - Active role tabs render as solid fills in their CMS badge color with matching content text color and shadow.
  - `'All'` role button renders in brand `#00BAFE` (filled when selected, outlined when unselected).

---

## 22. Vercel Serverless Route Parity & Blog 404 Resolution

### Root Cause & Serverless Router Alignment
- **Problem**: Vercel production deployment returned `404 Not Found` for all `/api/blog` requests (`Error fetching blogs: AxiosError: Request failed with status code 404`), preventing fetching, displaying, adding, editing, or deleting blog posts. While local Express (`server/index.js`) mounted `blogRoutes`, `api/serverless.js` (the Vercel catch-all API handler) never imported or registered the router.
- **Resolution**:
  - Imported `const blogRoutes = require('../server/routes/blog');` in `api/serverless.js`.
  - Mounted both canonical singular `/api/blog` and plural alias `/api/blogs` in `api/serverless.js`.
  - Added `/api/blogs` alias in `server/index.js` for complete local and production environment parity.

### Safe Cold-Start Skills Migration
- Integrated `{ syncAllPortfolioSkills } = require('../server/utils/skillMigration');` into `api/serverless.js`.
- Wrapped execution behind a module-level `let skillsSynced = false;` latch inside the pre-middleware, triggered as a non-blocking background promise (`syncAllPortfolioSkills().catch(...)`) so cold-start HTTP responses are never delayed or failed by background sync.

### Mongoose Model Recompilation Defense
- Updated all schemas in `server/models/` (`Blog.js`, `User.js`, `About.js`, `Contact.js`, `Education.js`, `Experience.js`, `Portfolio.js`, `Role.js`, `TechTool.js`) with `mongoose.models?.ModelName || mongoose.model(...)` to prevent `OverwriteModelError` during serverless container reuse.

### Automated Integration Verification
- Created `tests/serverlessBlog.test.ts` running in native Node runtime (`// @vitest-environment node`) with ephemeral HTTP server and `fetch`.
- Verified `GET /api/blog` (200), `GET /api/blogs` (200), `OPTIONS /api/blog` with CORS headers (200/204), unauthenticated `POST /api/blog` (401), and non-existent endpoints (404).

---

## 23. Mobile Viewport Layout Containment & Blog Tag Filter Z-Index Elevation

### Mobile Content Layout Shift & Viewport Bleed (Image 1)
- **Problem**: On mobile viewports (e.g., iPhone / iOS Safari), portfolio case study details and blog articles shifted and compressed to the left (~60% width), leaving an empty white gutter on the right side. This occurred because unbroken inline tokens (such as URLs in code or text), markdown tables, and media elements exceeded the mobile viewport width without wrapping. Because `html, body, #root, .App` lacked horizontal containment, WebKit expanded the layout viewport to the widest child element and zoomed the document out.
- **Root Cause & Technical Resolutions**:
  - **`overflow-x: clip` Root Containment**: Applied `overflow-x: clip; max-width: 100%; width: 100%; -webkit-text-size-adjust: 100%;` to `html, body, #root, .App`. Unlike `overflow-x: hidden` (which forces `overflow-y` to compute to `auto` and creates an independent scroll box that permanently breaks `position: sticky` on reading progress bars and sticky sidebars), `overflow-x: clip` cleanly clips horizontal overflow at the padding-box boundary without breaking `position: sticky` or window momentum scrolling.
  - **Selective Inline Code Wrapping vs Pre Code Block Preservation**: Targeted inline code tokens using `:not(pre) > code` with `overflow-wrap: anywhere !important; word-break: break-word !important; white-space: normal !important;`, while strictly preserving preformatted code blocks (`pre` & `pre code`) with `white-space: pre !important; overflow-x: auto !important; word-break: normal !important;` so syntax highlighting, tabs, and indentation remain pristine.
  - **Responsive Tables & Embedded Media**: Forced markdown `<table>` elements to `display: block !important; width: 100% !important; max-width: 100% !important; overflow-x: auto !important;` and constrained embedded media (`img`, `iframe`, `video`) to `max-width: 100% !important; height: auto;`.
  - **Flex `min-w-0` and Container Constraints**: Added `min-w-0 w-full max-w-full` to flex child `<main>` and `overflow-x-clip` to markdown bodies in `BlogDetail.tsx` and `PortfolioDetail.tsx` (while keeping wrapper ancestors free of `overflow-hidden` to protect `<ScrollProgressBar>`).
  - **Button Word-Break Exclusion**: Scoped link breaking to `a:not(.btn)` to prevent button text splitting (e.g. "Visit Project").

### Blog Tag Filter Dropdown Z-Index Stacking (Image 2)
- **Problem**: On the Blog Archive page (`/blogs`), opening the `🏷️ Filter by Tag ▾` dropdown rendered the menu underneath the blog card directly below it because the filter bar was statically positioned while blog cards possessed `position: relative` with `z-10` badges.
- **Resolution**:
  - Applied `relative z-30` to the filter bar container (`src/sections/blog/blog.tsx`).
  - Applied `relative inline-block z-40` to the tag dropdown anchor.
  - Retained `z-50` on the dropdown popover menu.
  - Applied `relative z-10` to the blog posts grid container.
  - Harmonized active year filter buttons (both `"All"` and numeric years) to cyan `#00BAFE` (`bg-[#00BAFE] text-white border-[#00BAFE] hover:bg-[#00BAFE]/90 font-semibold shadow-sm`), matching the portfolio archive implementation.
  - Added explicit test IDs (`blog-filter-bar`, `blog-tag-dropdown-anchor`, `blog-posts-grid`) and unit tests in `tests/blog.test.tsx`.

---

## 24. Removal of All Static AI Keys & Client-Side Credential Isolation

### Security Hardening & Zero Static Credentials
- **Problem**: Hardcoded API key literals (`oc_sk_c26451b97d8f_PeNlC8VXODkpok9xUXa2RwUZzOMUUic4`) were present as fallback defaults in server service and route files, and exposed in frontend configuration constants bundled to client browsers.
- **Resolutions**:
  - **Server Service Isolation (`server/services/aiService.js`)**: Removed static fallback literal; `DEEPSEEK_API_KEY` is now derived strictly from runtime `process.env.DEEPSEEK_API_KEY`.
  - **Server Route Status Check (`server/routes/ai.js`)**: Updated `hasApiKey` check to `!!process.env.DEEPSEEK_API_KEY`, eliminating the static string fallback.
  - **Client-Side Credential Stripping (`src/services/ai.ts`, `src/utils/aiHelpers.ts`)**: Removed `apiKey` property entirely from `OPENCODE_AI_CONFIG` and `AI_MODEL_CONFIG`. Because the browser never calls AI providers directly (all generation and rewriting requests are routed through authenticated `/api/ai/*` backend endpoints), client bundles now contain zero credential exposure.
  - **Documentation & Examples (`.env.example`)**: Replaced the active key literal with a generic placeholder `DEEPSEEK_API_KEY=your-deepseek-or-opencode-api-key`.
  - **Automated Regression Defense (`tests/aiHelpers.test.ts`)**: Added unit test assertions verifying that client configurations (`AI_MODEL_CONFIG`, `OPENCODE_AI_CONFIG`) do not expose an `apiKey` property.

---

## 25. Editorial Portfolio Redesign & Modern Web Guidance Compliance

### Design Tokens, Editorial Components & Live CMS Adapters
- **HTML & Design Tokens**: Updated `index.html` to load **Plus Jakarta Sans** and removed an invalid stray `<html data-theme="night"></html>` tag nested inside `<head>`. Configured editorial palette tokens (`brand: #2563eb`, `brand-light: #4ca7f8`, `brand-tint: #bce4fc`, `ink: #0f172a`, `paper: #f8f8fa`, `mint: #6ec98e`, `pink: #eb54a7`, `orange: #f19e38`, and `muted` mapped to Tailwind `neutral` to avoid DaisyUI `--color-neutral` collision) in `tailwind.config.cjs`, and added base/component styles (`.page-shell`, `.section-label`, `.section-title`, `.flat-button*`, `.dock-*`, `.hero-*`, `.field*`, `.editorial-track`, `.hero-marquee`, `@keyframes project-drift`) in `src/index.css`.
- **Unified Types & CMS Adapter Layer**: Created `src/types/portfolio.ts` and `src/data/portfolioData.ts` unifying fallback datasets (`PERSONAL_INFO`, `WORK_PROCESS_STEPS`, `SOCIAL_LINKS`, `PROJECTS`, `BLOG_POSTS`, `EXPERIENCES`, `EDUCATION_LIST`, `TECH_TOOLS`) with live CMS data mappers (`mapPortfolioItemToProject`, `mapCMSBlogToPost`, `mapCMSExperienceToView`, `mapCMSEducationToView`, `mapCMSTechToolToView`, `resolvePortfolioImageUrl`, `stripHtmlTags`).
- **Redesigned Public Components & Routes**:
  - Built/ported `Icons.tsx`, `ImagePlaceholder.tsx`, `FloatingNavigation.tsx`, `HeroProjectStrip.tsx`, `ProjectCard.tsx`, `BlogCard.tsx`, `WorkProcessSection.tsx`, `EditorialCarousel.tsx`, `CVModal.tsx`, and `Footer.tsx` in `src/components/`.
  - Updated `Home.tsx`, `PortfolioPage.tsx`, `PortfolioDetail.tsx`, `BlogPage.tsx`, `BlogDetail.tsx`, and `App.tsx`, and added `/design-system` (`DesignSystemPage.tsx`) while keeping `/cms/*` isolated and preserving password-protected portfolios, `ImageLightboxModal`, `ScrollProgressBar`, WYSIWYG/Markdown rendering, live contact form submission (`CMSStorage.addContactEntry` with `mailto:` fallback), and dynamic `cvURL`.

### `modern-web-guidance` Compliance Audits & Upgrades
- **Native `<dialog closedby="any">`**: Upgraded `CVModal.tsx`, `PasswordProtectionModal.tsx`, and `ImageLightboxModal.tsx` to native `showModal()`/`close()` with coordinate backdrop click fallback, CSS `overscroll-behavior: contain` (`dialog:modal`, `dialog::backdrop`), and zero `document.body.style.overflow` lock or custom `Tab` focus-trap loops.
- **Autofill, Validation & IME Safety**: Added `name`, `autoComplete` (`username`, `current-password`, `name`, `email`), `autoCorrect="off"`, `autoCapitalize="none"`, and `enterKeyHint` across `Login.tsx`, `PasswordProtectionModal.tsx`, `Home.tsx`, `PortfolioPage.tsx`, and `BlogPage.tsx`; styled `.field:user-invalid` / `.field-inverse:user-invalid`; guarded `Enter` handlers with `e.nativeEvent.isComposing || e.keyCode === 229` in `WYSIWYGEditor.tsx`, `BlogManagement.tsx`, and `PortfolioManagement.tsx`.
- **Landmarks, Icons & Carousel Accessibility**: Wrapped filter bars in semantic `<search>` landmarks, defaulted decorative SVGs in `Icons.tsx` to `aria-hidden="true"` and `focusable="false"`, added `aria-roledescription="carousel"/"slide"` and `overscroll-behavior-x: contain` to `EditorialCarousel`, configured `WorkProcessSection` as a single-row WAI-ARIA `tablist` with forced-colors support, and added `loading`/`decoding`/`fetchPriority` attributes.

---

## 26. View Transitions, Sticky Portfolio Detail, Swipe Carousel, Vibrant Footer, Greeting, GSAP & ISO Dates

- **Native CSS & SPA View Transitions**: Added `@view-transition { navigation: auto; }` and `::view-transition-old(root)` (`vt-page-out`) / `::view-transition-new(root)` (`vt-page-in`) animations gated by `@media (prefers-reduced-motion: no-preference)` (and disabled under `reduce`) in `src/index.css`; created `src/utils/viewTransitions.ts` (`navigateWithTransition`) calling `document.startViewTransition()` and shifting focus to destination `<h1>`/`<main>` across public navigation links.
- **Sticky Left Column on Single Portfolio Page**: Updated `PortfolioDetail.tsx` with `lg:items-start` and `overscroll-contain lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:pr-2` on `portfolio-detail-left-column` so the right-hand case study details scroll independently on desktop.
- **Swipe, Pointer-Drag & Step Controls (`HeroProjectStrip`)**: Enabled native horizontal scrolling (`overflow-x-auto`, `touch-action: pan-x pan-y`), pointer-drag scrubbing, touch/wheel auto-pause, and Previous/Next arrow buttons in `HeroProjectStrip.tsx`.
- **Vibrant Editorial Footer & Dynamic Greeting**: Rebuilt `Footer.tsx` (`bg-brand` CTA banner, `mint`/`orange`/`pink` editorial stripe, live Bali `Asia/Makassar` clock, `<nav aria-label="Footer navigation">`, social pills, and `"Back to top"` action using `ArrowUpIcon` / `ChevronDownIcon`); exported `getGreetingText` in `src/others/greeting.tsx` (`Good Morning` / `Good Afternoon` / `Good Evening`) to replace `"Hello"` in `Home.tsx`.
- **GSAP Entrance Animations**: Added `gsap` (`package.json`) and created `src/utils/gsapAnimations.ts` (`useGSAPPageEntrance` using `gsap.context()` and `ScrollTrigger` for hero stagger and section reveals, skipped under `prefers-reduced-motion` and JSDOM test environments).
- **Timezone-Safe ISO Date Formatting**: Created `src/utils/dateFormat.ts` (`formatMonthYear`, `formatFullDate`, `toISODateAttribute`) to format raw ISO strings like `"2025-10-01T00:00:00.000Z"` as `"Oct 2025"` / `"Oct 1, 2025"` without local UTC shift, applied across `portfolioData.ts`, `BlogCard.tsx`, `BlogDetail.tsx`, `BlogManagement.tsx`, `EducationManagement.tsx`, and `ExperienceManagement.tsx` (`tests/dateFormat.test.ts`).
- **Multi-Option Work Archive Filters**: Restored Role pills with counts, Year filter pills, multi-select Technology dropdown with removable chips, keyword search, and `"Clear filters"` on `/portfolio`.

---

## 27. Contact Consolidation, Structure Cleanup, Experience/Education Tabs, Hover CTA & End-Date Sorting

- **Email & Social/Copy Consolidation**: Replaced `tino.jehaut@gmail.com` with `valentinojehaut@gmail.com` across `portfolioData.ts`, `Home.tsx`, `Footer.tsx`, `CVModal.tsx`, and `PortfolioDetail.tsx`; removed `"Open for collaborations & product engineering"` from `Footer.tsx`, removed `"Upwork"` from `portfolioData.ts` / `Footer.tsx`, and removed `"Design System"` navigation links from `FloatingNavigation.tsx` and `Footer.tsx` (leaving `/design-system` accessible directly).
- **Directory Consolidation (`src/components/` Cleanup)**: Extracted `src/components/ExperienceEducationSection.tsx`, migrated legacy test imports (`portfolio.test.tsx`, `portfoliocard.test.tsx`, `publicFormatting.test.tsx`, `techToolAutoSync.test.tsx`, `blog.test.tsx`) to `src/components/` and `src/pages/`, and removed obsolete `src/sections/` and `src/hook/` directories (`useHorizontalScroll.tsx`, `useScrollPosition.tsx`).
- **Accessible `"Experiences"` & `"Education"` Tabs**: Implemented WAI-ARIA `tablist`/`tab`/`tabpanel` switching in `ExperienceEducationSection.tsx` with roving `tabIndex`, `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation, `.tab-editorial` styling (`src/index.css`), `#education`/`#experience` hash synchronization, and direct DOM `hidden="until-found"` + `beforematch` Find-in-Page state synchronization.
- **Hover/Focus Card CTA Reveal & Descending End-Date Order**: Added `.card-hover-cta` in `src/index.css` and applied it in `ProjectCard.tsx` and `BlogCard.tsx` so overlay CTA buttons stay hidden until pointer hover or `:focus-within` on hover-capable devices while remaining visible under `@media (hover: none)`. Added `sortByLatestEndDate` in `src/utils/dateFormat.ts` (`Present`/`Now`/`Current` first, then descending end date) across `CVModal.tsx`, `ExperienceEducationSection.tsx`, `Home.tsx`, `App.tsx`, `EducationManagement.tsx`, and `server/routes/education.js`.

---

## 28. Work Page Filter Overhaul, Grid/Table Switcher & Responsive Mobile Table/Filter Dialog

- **Slim Inline Filter Bar & Grid/Table View Switcher**:
  - Consolidated `PortfolioPage.tsx` filters into a compact two-tier bar (`bg-paper`, dropping duplicate `<select>` dropdowns) and added a keyboard-accessible `role="toolbar"` Grid/Table switcher (`GridViewIcon`, `TableRowsIcon` in `Icons.tsx`) with `aria-pressed`, arrow-key roving focus, and `?view=table` URL sync.
  - Created `src/components/PortfolioTable.tsx` with semantic `<table>`, focusable `.portfolio-table-wrapper`, sticky left-aligned headers (`No.`, `Project`, `Role`, `Link`, `Year`), zero-padded row indices (`001`, …), left-aligned year cells, `Protected` year masking, desktop below-row hover/focus preview card (`portfolio-table-preview`), and `PasswordProtectionModal` support.
- **Mobile Filter Dialog & Two-Column Mobile Table**:
  - Extracted shared `src/components/PortfolioFilterControls.tsx` (`variant="inline"` vs `variant="modal"`) and created `src/components/MobileFilterDialog.tsx` (`<dialog closedby="any">`, active filter count pill, `Clear all`, live `"Show N project(s)"` close CTA), triggered from the `md:hidden` `Filter` button (`FilterIcon` in `Icons.tsx`) and auto-closed when expanding to `min-width: 768px`.
  - Updated `@container (width < 640px)` rules in `src/index.css` to hide `thead`, `td[data-col='roles']`, `td[data-col='link']`, and `td[data-col='year']`, rendering clean two-column mobile table rows (`001` pinned left, project title link right-aligned). Expanded `tests/PortfolioPage.test.tsx`.

---

## 29. 16:9 Portfolio Media, Hero Carousel All-Items/Toggletip, Code Block Fix & Blue Resume Pill

- **`16:9` Portfolio Media Standardization (`aspect-video`)**: Updated portfolio thumbnail containers, dimension hints, and fallbacks to `aspect-video` across `HeroProjectStrip.tsx`, `ProjectCard.tsx`, `Home.tsx`, `PortfolioTable.tsx`, `PortfolioDetail.tsx`, and `ImagePlaceholder.tsx`.
- **Hero Carousel (`HeroProjectStrip.tsx`) — All Projects, Non-Clickable Visuals, Toggletip & Play/Pause**:
  - Removed `.slice(0, 6)` so **all** published portfolio items render across the hero marquee instead of capping at 6.
  - Removed slide click links, overlay project titles, and arrow icons so hero slides act purely as swipeable/draggable `16:9` previews.
  - Added `InfoIcon`, `PlayIcon`, and `PauseIcon` (`Icons.tsx`); replaced the helper `<p>` caption with an accessible `"i"` toggletip (`popover="hint"`, `popoverTargetAction="show"`, `interestfor`, `role="tooltip"`), conditional polyfills (`src/utils/tooltipPolyfills.ts` with `@oddbird/popover-polyfill` + `interestfor` + `src/types/polyfills.d.ts`), and `@supports (position-area: block-end)` positioning (`src/index.css`); replaced `"Pause previews"`/`"Play previews"` text with an icon-only Play/Pause button (`data-testid="hero-strip-play-pause"`).
- **Single Portfolio `<code>` & `<pre>` Dark-Mode Fix (`src/App.css`)**: Prevented DaisyUI dark-mode `:root:not([data-theme])` variables (`--color-base-200`, `--color-base-300`, `--color-neutral`) from painting inline `<code>` and `<pre>` elements black on white public detail pages by setting light `--tw-prose-code`, `--tw-prose-pre-code`, `--tw-prose-pre-bg`, `#f4f4f5`/`#0f172a`/`#d4d4d8` inline code styling (`16.24:1` contrast), `#f8f8fa` `<pre>` blocks (`16.83:1` contrast), and unboxed transparent `<pre> <code>` inside `.portfolio-markdown` and `.wysiwyg-content`.
- **Pill Navigation `"Résumé"` Primary Blue Styling (`src/index.css`, `FloatingNavigation.tsx`)**: Added `.dock-item-primary` (`border border-transparent bg-brand text-white hover:bg-[#1d4ed8] focus-visible:outline-ink`; `5.17:1` text/icon contrast, `6.70:1` on hover) and applied it to the desktop `"Résumé"` button in `FloatingNavigation.tsx` so text and `DownloadIcon` (`stroke="currentColor"`) render white on brand blue while active-link underlines remain unique to `.dock-item-active`.
- **Test & Build Verification**: Added/updated tests in `FloatingNavigation.test.tsx`, `HomeRedesign.test.tsx`, and `PortfolioDetail.test.tsx`; full Vitest suite passes (**21 test files, 93 tests**) and `npm run build` (`tsc && vite build`) compiles cleanly with zero errors.

---

## 30. Design System Inspirations, 6-Step Spec-Driven Work Process CRUD, CMS Light Theme & About Upload Fix

- **Design System Page Reference Links (`src/pages/DesignSystemPage.tsx`, `tests/App.test.tsx`)**: Added `Daniella Marynova` (`https://hellodani.co/?ref=killerportfolio`) and `Marijana Pavlinić` (`https://marijanapav.com/`) at the top of `DESIGN_REFERENCES` ahead of Pentagram, Studio Lenzing, and It’s Nice That, rendering structured `<ul role="list">` / `<li>` cards (`rel="noopener noreferrer"`) with automated assertions in `tests/App.test.tsx`.
- **6-Step Spec-Driven Work Process & Full-Stack CRUD**:
  - Inserted **`Development`** right after **`Prototype`** in `src/data/portfolioData.ts` (`Empathize` → `Define` → `Ideate` → `Prototype` → `Development` → `Test`), presenting plain-paragraph descriptions covering Spec-Driven Development with AI-assisted workflows (`PRD` → `ERD` → `Design Brief` → `Local Development` → `Unit Tests` → `CI/CD Pipeline` → `Staging` → `In Production` → Agile methodology).
  - Updated `src/components/WorkProcessSection.tsx` subtitle to `"I combine design thinking with spec-driven development—from research and prototyping through structured engineering, automated testing, and iterative delivery."`, changed the tablist `aria-label` to `"Work process steps"`, added dynamic `steps?: WorkProcessStep[]` support (falling back to `WORK_PROCESS_STEPS`), and connected `src/pages/Home.tsx` to `CMSStorage.getWorkProcesses(true)`.
  - Added backend model, defaults, seed script, and API routes in `server/data/defaultWorkProcessSteps.js`, `server/models/WorkProcess.js`, `server/routes/workProcess.js` (`GET /`, `GET /:id`, `POST /seed`, `POST /`, `PUT /:id`, `DELETE /:id`), mounted `/api/work-process` in both `server/index.js` and `api/serverless.js`, and added initial database seeding in `server/scripts/initDatabase.js`.
  - Wired `src/types/portfolio.ts`, `src/services/api.ts`, and `src/cms/apiStorage.ts` (`CMSWorkProcessStep`), created `src/cms/pages/WorkProcessManagement.tsx` (Create, Edit, Delete, Up/Down ordering, Publish/Hide toggle, `Import Default 6 Steps`), registered `/cms/work-process` in `src/App.tsx`, and added **`Work Process`** as a top-level item in `src/cms/components/CMSLayout.tsx`.
- **CMS Light Theme Lock (`tailwind.config.cjs`, `index.html`, `src/index.css`, `src/cms/*`)**:
  - Locked DaisyUI v5 to `themes: ['light --default']` in `tailwind.config.cjs` to eliminate generated `@media (prefers-color-scheme: dark)` CSS rules, and set `<html lang="en" data-theme="light">`, `<meta name="color-scheme" content="light" />` (`index.html`), and `color-scheme: light;` (`src/index.css`).
  - Applied explicit `data-theme="light"` and high-contrast light surface/input/badge classes (removing dark-inverting `bg-base-*`, `text-base-content*`, `border-base-*`, `badge-neutral`, and dark inputs) across `CMSLayout.tsx`, `Login.tsx`, `AboutManagement.tsx`, `ExperienceManagement.tsx`, `BlogManagement.tsx`, `EducationManagement.tsx`, `PortfolioManagement.tsx`, `RolesManagement.tsx`, `TechToolsManagement.tsx`, `AITest.tsx`, `WYSIWYGEditor.tsx`, and `AIPortfolioModal.tsx`.
- **About Me Profile Image Upload Fix (`src/cms/pages/AboutManagement.tsx`, `src/services/api.ts`, `server/config/cloudinary.js`, `server/routes/upload.js`)**:
  - Updated `apiService.uploadProfileImage(file)` to use direct signed Cloudinary upload (`profiles` folder) first with `/upload/profile` fallback; increased Multer `uploadProfile` limit from 5MB to `10MB` with `profileImageFileFilter` (`server/config/cloudinary.js`) and JSON `400` error wrapping on `POST /api/upload/profile` (`server/routes/upload.js`).
  - Converted the profile image dropzone into a full-surface clickable `<label data-testid="profile-image-dropzone">` and drag-and-drop area with MIME/10MB validation, file-input reset in `finally`, server error extraction, and staged preview state (`'Profile image uploaded! Click "Save Changes" below to publish it.'`) until **Save Changes** is submitted.
- **Test & Build Verification**: Updated `tests/WorkProcessSection.test.tsx` and `tests/AboutManagement.test.tsx`, and added `tests/WorkProcessManagement.test.tsx` and `tests/serverlessWorkProcess.test.ts`; full suite passes (**23 test files, 104 tests**), `npm run build` (`tsc && vite build`) succeeds with zero errors, and `dist/assets/*.css` contains zero `prefers-color-scheme: dark` blocks.

---

## 31. Full Frontend CMS Connectivity, Social Links CRUD, Extended Site Copy & Brand-Blue Loading Screen

- **Social Links Full-Stack CRUD (`/api/social-links` & `/cms/social-links`)**:
  - Created `server/data/defaultSocialLinks.js` (Email, GitHub, LinkedIn defaults), `server/models/SocialLink.js` (`label`, `href`, `external`, `order`, `isPublished`), and `server/routes/socialLinks.js` (`GET /`, `GET /:id`, `POST /seed`, `POST /`, `PUT /:id`, `DELETE /:id`).
  - Mounted `/api/social-links` in `server/index.js` and `api/serverless.js`, and added initial default seeding in `server/scripts/initDatabase.js`.
  - Added `CMSSocialLink`, `mapCMSSocialLinkToView`, and CRUD API/storage methods in `src/types/portfolio.ts`, `src/data/portfolioData.ts`, `src/services/api.ts`, and `src/cms/apiStorage.ts`.
  - Created `src/cms/pages/SocialLinksManagement.tsx` (Create, Edit, Delete, Up/Down ordering, Publish/Hide toggle, `Import Default Social Links`), registered `/cms/social-links` in `src/App.tsx`, and added **Social Links** under the **About Me ▾** dropdown in `src/cms/components/CMSLayout.tsx`.
- **Extended About Me & Site Copy (`/api/about` & `/cms/about`)**:
  - Extended `server/models/About.js`, `server/routes/about.js`, and `AboutData` (`src/cms/apiStorage.ts`) with 17 optional site-copy and identity fields: Identity & Contact (`name`, `fullName`, `location`, `email`), Hero & Work Process Copy (`heroHeadline`, `heroSubheadline`, `workProcessSubtitle`), About Stats & Résumé Summary (`yearsExperience`, `yearsExperienceLabel`, `selectedProjectsLabel`, `degreesCount`, `degreesLabel`, `resumeSummary`), and Contact & Footer Copy (`contactHeading`, `contactSubtext`, `footerCtaHeading`, `footerBio`).
  - Expanded `src/cms/pages/AboutManagement.tsx` with structured card sections for Identity & Contact, Hero & Work Process Copy, About Stats & Résumé Summary, and Contact & Footer Copy, plus live public preview synchronization.
- **Remaining Frontend Elements & CMS Dashboard Connected**:
  - Connected `src/pages/Home.tsx` to dynamic About/Site Copy, custom role ordering (`CMSStorage.getRoles()`), and published Social Links (`CMSStorage.getSocialLinks(true)`).
  - Updated `src/components/WorkProcessSection.tsx` to accept a dynamic `subtitle?: string` prop.
  - Updated `src/components/ExperienceEducationSection.tsx` to render uploaded company logo thumbnails (`exp.logoURL`) with graceful fallback.
  - Updated `src/components/CVModal.tsx` to render dynamic `name`, `location`, `email`, `resumeSummary`, and the full `educationList` (removing the `.slice(0, 2)` cap).
  - Updated `src/components/Footer.tsx` to accept `aboutData` and `socialLinks` props or independently hydrate missing `aboutData` / `socialLinks` via `CMSStorage.getAbout()` and `CMSStorage.getSocialLinks(true)`.
  - Rebuilt `src/cms/pages/Dashboard.tsx` using `Promise.allSettled` across all 9 collections (Portfolios, Blogs, Experiences, Work Process, Education, Tech Tools, Roles, Social Links, Contact Entries, plus About Me status).
- **Brand-Blue Full-Screen Loading Screen (`src/components/LoadingScreen.tsx`)**:
  - Created `src/components/LoadingScreen.tsx` featuring `bg-brand` (`#2563eb`), centered `/favicon.ico`, and smooth `transition-opacity duration-500 ease-in-out motion-reduce:duration-150` (`opacity-100` vs `opacity-0 pointer-events-none`).
  - Integrated `<LoadingScreen isLoading={loading} />` in `src/App.tsx`, `src/pages/PortfolioDetail.tsx`, and `src/pages/BlogDetail.tsx`.
- **Test & Build Verification**:
  - Added `tests/LoadingScreen.test.tsx`, `tests/SocialLinksManagement.test.tsx`, and `tests/serverlessSocialLinks.test.ts`, and updated `tests/CVModal.test.tsx`, `tests/AboutManagement.test.tsx`, and `tests/HomeRedesign.test.tsx`.
  - Verified full Vitest suite passes (**26 test files, 116 tests**) and `npm run build` (`tsc && vite build`) exits 0.

---

## 32. Database Connectivity Hardening, Vite API Proxy & iPhone Top/Bottom Browser Bar Fix

- **Frontend API Base URL Resolution & Vite Proxy (`src/services/api.ts`, `vite.config.ts`, `.env`, `.env.example`)**:
  - Exported and wired `resolveApiBaseUrl()` in `src/services/api.ts`: enforces `import.meta.env.PROD` over `VITE_APP_ENV=development` during production builds, ignores placeholder domains (`your-portfolio.vercel.app`, `your-preview-url.vercel.app`), and falls back to same-origin `'/api'` whenever a `localhost` / `127.0.0.1` URL is encountered on a non-localhost hostname (such as an iPhone on LAN or Vercel deployments). Also applied matching sanitization to `APP_URL`.
  - Configured `server: { host: true, proxy: { '/api': { target: 'http://localhost:5001', changeOrigin: true } } }` in `vite.config.ts` and updated `.env` / `.env.example` so `npm run build` never bakes `http://localhost:5001/api` into `dist/assets/index-*.js`.
- **Serverless & Express Database Connection Pooling & CORS (`api/serverless.js`, `server/index.js`)**:
  - Cached the in-flight `cachedPromise` in `connectToDatabase()` across `api/serverless.js` and `server/index.js` (removing `bufferCommands: false` and resetting stale references on disconnect) so concurrent cold-start requests share the same `mongoose.connect()` handshake without racing.
  - Added `/api` path prefix normalization middleware in `api/serverless.js`, expanded CORS (`isOriginAllowed`) to permit `VERCEL_PROJECT_PRODUCTION_URL`, `https://*.vercel.app` previews, and private LAN IPs (`192.168.x.x`, `10.x.x.x`, `172.16–31.x.x`), and updated `GET /api/health` in both `server/index.js` and `api/serverless.js` to report `database.connected`, `database.status`, and `database.name`.
- **iPhone Top & Bottom Browser Bar Color Fix (`index.html`, `src/components/LoadingScreen.tsx`)**:
  - Added `<meta name="theme-color" content="#f8f8fa" />` in `index.html` to keep iOS Safari's top status bar and bottom address/tab bar aligned with the light `#f8f8fa` page background.
  - Updated `src/components/LoadingScreen.tsx` to preserve its 500ms `ease-in-out` fade-out transition when `isLoading` becomes `false` and then unmount (`return null`) via `onTransitionEnd` and a `550ms` fallback timer while keeping `meta[name="theme-color"]` synced to `#f8f8fa`, preventing iOS Safari from sampling a residual `fixed inset-0 bg-brand` element.
- **Test & Build Verification**:
  - Expanded `tests/LoadingScreen.test.tsx` (7 tests covering fade-out unmounting, `theme-color` sync, and `resolveApiBaseUrl`) and `tests/serverlessSocialLinks.test.ts` (4 tests including `GET /api/health` and stripped `/api` path normalization).
  - Verified full Vitest suite passes (**26 test files, 122 tests**), `npm run build` (`tsc && vite build`) exits 0 with zero `http://localhost:5001/api` occurrences in `dist/assets/` and `<meta name="theme-color" content="#f8f8fa" />` in `dist/index.html`, and live concurrent requests against `api/serverless.js` connect to MongoDB Atlas (`portfolio_cms`).

---

## 33. Database Migration to LayerBase (DocumentDB 1.0.0) & CMS-Wide Error States

- **Database Provider Migration (MongoDB Atlas → LayerBase / DocumentDB 1.0.0)**:
  - Migrated the cloud database backend from **MongoDB Atlas** to **LayerBase (using DocumentDB 1.0.0)** while preserving Mongoose 8.18.0 ODM compatibility and connection management through `MONGODB_URI`.
- **Experience Rich-HTML Validation Limit Fix (`server/models/Experience.js`)**:
  - Raised `maxlength` constraints (`title` and `companyName` to `200`, `duration` to `100`, and `description` to `20000`) so rich TipTap HTML payloads (`<ul><li><p>...</p></li></ul>`) save cleanly without triggering Mongoose `ValidatorError` rejections at 1,000 characters.
- **Unified Backend Route Error Handler (`server/utils/errorHandler.js` & `server/routes/*.js`)**:
  - Added `handleRouteError` in `server/utils/errorHandler.js` to format Mongoose `ValidationError`, duplicate key (`11000`), and `CastError` failures into structured HTTP `400` JSON responses (`{ success: false, message, errors, fieldErrors }`) with `500` fallbacks.
  - Integrated `handleRouteError` and structured `fieldErrors` across all 10 CMS API route modules (`experiences.js`, `education.js`, `portfolio.js`, `blog.js`, `about.js`, `roles.js`, `techTools.js`, `workProcess.js`, `socialLinks.js`, and `contact.js`).
- **Frontend Error Parser, Status Banner & CMS-Wide Rollout (`src/cms/*`)**:
  - Created `src/cms/utils/errorUtils.ts` (`parseCMSError`, `formatCMSErrorText`, `stripHtmlContent`) and `src/cms/components/CMSStatusBanner.tsx` (`CMSStatusBanner` with details, `Retry`, and `Dismiss`; `CMSFieldError`; `getCMSInputErrorClasses`; `CMSMessage`).
  - Integrated structured error banners and inline field error states across `ExperienceManagement.tsx` (with a `20,000`-character counter), `EducationManagement.tsx`, `PortfolioManagement.tsx`, `BlogManagement.tsx`, `AboutManagement.tsx`, `WorkProcessManagement.tsx`, `SocialLinksManagement.tsx`, `RolesManagement.tsx`, `TechToolsManagement.tsx`, and `ContactEntries.tsx`.
  - Updated `Dashboard.tsx` to detect partial or total failures across the 9 `Promise.allSettled` collection fetches and render a recoverable `Retry` banner (`dataTestId="dashboard-error-banner"`).
  - Added `AuthService.loginWithDetails` in `src/cms/auth.ts` and wired `CMSStatusBanner` into `Login.tsx` so network/server errors display real failure details instead of falling back to `"Invalid email or password"`.
- **Test & Build Verification**:
  - Added `tests/CMSErrorStates.test.tsx` (6 tests covering `Experience` schema limit, `handleRouteError`, `parseCMSError`, `ExperienceManagement`, and `Dashboard` error states).
  - Verified full Vitest suite passes (**27 test files, 128 tests**) and `npm run build` (`tsc && vite build`) compiles cleanly with zero errors.

---

## 34. Database Loading Skeletons, Hidden Scrollbars & Vite Route/Vendor Code-Splitting

- **Layout-Matched Database Skeletons & Progressive Image Shimmer (`src/components/Skeleton.tsx`)**:
  - Created `src/components/Skeleton.tsx` containing reduced-motion-safe (`animate-pulse motion-reduce:animate-none`) skeleton primitives and section loaders: `SkeletonBox`, `ProgressiveImageFrame`, `HeroStripSkeleton`, `ProjectCardSkeletonGrid`, `BlogCardSkeletonGrid`, `PortfolioTableSkeleton`, `FilterBarSkeleton`, `WorkProcessSkeleton`, `AboutSectionSkeleton`, `TimelineListSkeleton`, `PortfolioDetailSkeleton`, `BlogDetailSkeleton`, `FooterSkeleton`, and `CVModalSkeleton`.
  - Replaced synchronous static initial fallback rendering (`PROJECTS`, `BLOG_POSTS`, `EXPERIENCES`, `EDUCATION_LIST`, `TECH_TOOLS`, `WORK_PROCESS_STEPS`, `SOCIAL_LINKS`, `PERSONAL_INFO`) while fetching live database records across `App.tsx`, `Home.tsx` (per-section `loadingState`), `PortfolioPage.tsx`, `BlogPage.tsx`, `HeroProjectStrip.tsx`, `WorkProcessSection.tsx`, `ExperienceEducationSection.tsx`, `CVModal.tsx`, and `Footer.tsx`. Static datasets remain strictly as offline/rejected recovery fallbacks.
  - Kept the brand-blue `<LoadingScreen />` overlay in `App.tsx`, `PortfolioDetail.tsx`, and `BlogDetail.tsx`, swapping empty loading containers underneath `PortfolioDetail` / `BlogDetail` with `<PortfolioDetailSkeleton />` and `<BlogDetailSkeleton />`.
  - Added `ProgressiveImageFrame` image-load shimmer behind remote images in `ProjectCard.tsx`, `BlogCard.tsx`, `HeroProjectStrip.tsx`, `PortfolioDetail.tsx`, `BlogDetail.tsx`, and `Home.tsx` portrait, and added `isLoading` dependencies in `HeroProjectStrip.tsx` so `IntersectionObserver`, `ResizeObserver`, and toggletip listeners re-bind cleanly after skeletons resolve.
- **Global Hidden Scrollbars (`src/index.css`, `src/App.css`)**:
  - Applied standard `scrollbar-width: none` across `html`, `body`, and nested elements in `src/index.css`, paired with an `@supports not (scrollbar-width: none)` `::-webkit-scrollbar` fallback (`display: none; width: 0; height: 0`) so mouse-wheel, trackpad, touch swipe, and keyboard scrolling work normally without visible scrollbars.
  - Updated mobile `.portfolio-gallery` in `src/App.css` from `scrollbar-width: thin` to `scrollbar-width: none`.
- **Vite Route & Vendor Code-Splitting (`src/App.tsx`, `vite.config.ts`)**:
  - Kept `Home.tsx` eager in the entry chunk and converted public subpages (`PortfolioPage`, `PortfolioDetail`, `BlogPage`, `BlogDetail`, `DesignSystemPage`) plus all 13 CMS admin pages to `React.lazy(() => import(...))` inside `<Suspense fallback={<RouteSuspenseFallback isCMSRoute={isCMSRoute} />}>`.
  - Added `build.rollupOptions.output.manualChunks` (`resolveManualChunk(id)`) in `vite.config.ts` isolating `vendor-react`, `vendor-prosemirror`, `vendor-tiptap`, `vendor-gsap`, and `vendor-utils`, keeping the default `500` kB chunk warning limit untouched.
  - Reduced the main entry chunk `dist/assets/index-*.js` from `1,845.17 kB` (`466.02 kB` gzip) down to `233.96 kB` (`42.85 kB` gzip) with every generated JS chunk strictly under `500` kB (`vendor-react` `434.49 kB`, `vendor-prosemirror` `219.77 kB`, `vendor-tiptap` `175.53 kB`, `vendor-gsap` `114.55 kB`, `vendor-utils` `109.73 kB`) and **zero** Vite chunk warnings.
- **Test & Build Verification**:
  - Created `tests/SkeletonLoading.test.tsx` (6 tests covering pending-promise skeleton rendering on `Home`, `PortfolioPage`, `BlogPage`, `PortfolioDetail`, `BlogDetail`, and `CVModal`, offline fallback on rejection, and hidden scrollbar CSS rules) and updated `tests/HomeRedesign.test.tsx` to await async `Home` hydration.
  - Verified full Vitest suite passes (**28 test files, 134 tests**) and `npm run build` (`tsc && vite build`) compiles cleanly with zero errors or chunk size warnings.

---

## 35. GSAP Micro-Interactions, LayerBase SWR Caching & Cloudinary Asset Optimization

- **Purposeful GSAP Choreography & Micro-Interactions (`src/utils/gsapAnimations.ts`)**:
  - Upgraded `useGSAPPageEntrance` with `dataset.gsapAnimated` hydration tracking (set in `onStart`) and `ScrollTrigger.refresh()` so incremental LayerBase section hydration never resets or replays already-revealed hero/section elements.
  - Added staggered section child reveals (`[data-gsap="reveal-item"]` on `#tools`), ScrollTrigger metric count-ups (`[data-gsap="stat-value"]` on `#about`), tactile pill button press & directional SVG arrow glides (`.flat-button`, `.text-link`, `.icon-button`, plus `data-gsap-arrow="up"` on `Footer` "Back to top"), and coordinated card hover/focus media zoom + CTA lift (`[data-gsap="card-interactive"]`).
  - Added imperative helpers (`animateElementTransition`, `animateImageReveal`, `animateFloatingPreviewY`) powering smooth `0px`-frame image settle animations (`ProjectCard.tsx`, `BlogCard.tsx`, `HeroProjectStrip.tsx`, `BlogDetail.tsx`, `Home.tsx`), direction-aware step transitions in `WorkProcessSection.tsx`, staggered tab reveals in `ExperienceEducationSection.tsx`, filter/view transitions in `Home.tsx`, `PortfolioPage.tsx`, and `BlogPage.tsx`, mobile dock drawer entry in `FloatingNavigation.tsx`, smooth vertical thumbnail gliding in `PortfolioTable.tsx`, and compositor-only `transform: scaleX(...)` reading progress in `ScrollProgressBar.tsx`.
  - Preserved strict `prefers-reduced-motion: reduce` and Vitest/JSDOM no-op guards (`shouldSkipGSAPMotion()`) so all elements remain immediately visible without layout shifts.
- **Two-Tier Client SWR Cache & Request Deduplication (`src/utils/cmsCache.ts`, `src/cms/apiStorage.ts`, `src/services/api.ts`)**:
  - Created `src/utils/cmsCache.ts` combining an in-memory `Map`, `localStorage` persistence (`portfolio_cms_cache_v1:` with `5m` fresh TTL and `24h` stale-while-revalidate window), in-flight Promise deduplication, and prefix-based invalidation (`setCMSCacheTestMode` keeps Vitest suites isolated unless explicitly enabled).
  - Wired `CMSStorage` and `apiService.getExperiences` to share in-flight requests across `App.tsx`, `Home.tsx`, and `Footer.tsx`, expose synchronous `peekCached*` readers (`Home.tsx`, `PortfolioPage.tsx`, `PortfolioDetail.tsx`, `BlogPage.tsx`, `BlogDetail.tsx`, `App.tsx`, `Footer.tsx`) so cached route switches render without flashing skeletons or `LoadingScreen`, bypass cache on `/cms/*` admin routes, and invalidate affected keys on every CMS create/update/delete/seed mutation.
- **Server-Side LayerBase Cache, `.lean()` Reads & `Cache-Control` Headers (`server/utils/responseCache.js`, `server/routes/*.js`, `server/index.js`)**:
  - Created `server/utils/responseCache.js` providing `60s` per-instance in-memory caching (`getCachedResponse`/`setCachedResponse`, skipped for authenticated CMS requests and test runs unless enabled), automatic mutation invalidation (`invalidateServerCache`), `setPublicCacheHeaders` (`public, max-age=60, s-maxage=300, stale-while-revalidate=600` for public GETs; `private, no-cache` when `Authorization` is present), and safe `execLean()` wrappers across `portfolio.js`, `blog.js`, `about.js`, `experiences.js`, `education.js`, `techTools.js`, `roles.js`, `workProcess.js`, and `socialLinks.js`.
  - Deferred `syncAllPortfolioSkills()` in `server/index.js` via `setImmediate` so startup skill migration never blocks initial LayerBase reads.
- **Cloudinary Responsive Delivery & Hero Marquee Resource Priority (`src/utils/contentMigration.ts`, `src/components/HeroProjectStrip.tsx`, `index.html`, `PortfolioDetail.tsx`)**:
  - Added `optimizeCloudinaryImageUrl`, `buildCloudinarySrcSet` (`f_auto,q_auto,c_limit,w_*`), and `enhanceRichHtmlMedia` (`loading="lazy" decoding="async"` on inline rich-text `<img>` tags and `preload="metadata"` on `<video>`), plus `<link rel="preconnect" href="https://res.cloudinary.com" crossorigin />` in `index.html`.
  - Applied `fetchPriority="high"` to the first primary hero slide in `HeroProjectStrip.tsx`, demoted off-screen (`index >= 3`) and cloned marquee slides (`before`/`after`) with `loading="lazy"` and `fetchPriority="low"`, and added explicit `width={1280}` / `height={720}` attributes on the `PortfolioDetail` `<video>` player.
- **Test & Build Verification**:
  - Created `tests/performanceAndGSAP.test.tsx` (7 tests covering SWR cache deduplication & persistence, background revalidation & prefix invalidation, Cloudinary URL/srcSet helpers, `HeroProjectStrip` fetch priorities, `responseCache` `execLean`/headers/caching, GSAP guards, and `CMSStorage` cache invalidation).
  - Verified full Vitest suite passes (**29 test files, 141 tests**) and `npm run build` (`tsc && vite build`) compiles cleanly with zero errors.

---

## 36. Preloader Progress Bar, Percentage Indicator & Editable Work Process Title

- **Native `<progress>` Bar & Percentage Readout (`src/components/LoadingScreen.tsx`, `src/index.css`)**:
  - Added an accessible native `<progress max={100}>` bar (`data-testid="loading-progress-bar"`) and `tabular-nums` percentage text (`data-testid="loading-progress-percentage"`) stacked beneath `/favicon.ico` on the `bg-brand` (`#2563eb`) overlay.
  - Added optional `progress?: number` prop support paired with smooth asymptotic trickle up to `92%` while `isLoading` is `true` (`80ms` ticks, or `250ms` when `prefers-reduced-motion: reduce`), snapping immediately to `100%` when `isLoading` becomes `false` (preserving immediate `opacity-0`, `pointer-events-none`, `aria-hidden="true"`, and fade-out unmounting) and resetting on subsequent loads.
  - Exported `allSettledWithProgress` from `src/components/LoadingScreen.tsx` to report `0–100` completion milestones as concurrent promises settle.
  - Styled `.preloader-progress` in `src/index.css` (`appearance: none`, `border: 0 solid`, `overflow: clip`, `4px` rounded `rgb(255 255 255 / 0.24)` track, `#ffffff` fill, separate `::-webkit-progress-bar` / `::-webkit-progress-value` / `::-moz-progress-bar` rules, and `@media (forced-colors: active)` overrides).
- **Real Request Milestone Wiring (`src/App.tsx`, `src/pages/PortfolioDetail.tsx`)**:
  - Wired `allSettledWithProgress` into `loadCVContext()` (`App.tsx`, 3 concurrent requests) and `fetchPortfolio()` (`PortfolioDetail.tsx`, 2 concurrent requests) to feed live progress milestones into `<LoadingScreen />`.
- **CMS-Editable Work Process Section Title (`server/models/About.js`, `server/routes/about.js`, `src/cms/pages/AboutManagement.tsx`, `src/components/WorkProcessSection.tsx`, `src/pages/Home.tsx`)**:
  - Added `workProcessTitle` (`default: 'Bringing structure to creative ideas.'`) to `About` schema, `OPTIONAL_ABOUT_TEXT_FIELDS`, `AboutData` (`src/cms/apiStorage.ts`), `apiService.updateAbout` (`src/services/api.ts`), and `AboutManagement.tsx` (`Work Process Title` field under **Hero & Work Process Copy**).
  - Wired `title={aboutData?.workProcessTitle}` from `Home.tsx` into `WorkProcessSection.tsx` (`#process` heading), preserving the brand-blue period accent (`.text-brand`), skeleton placeholder while `About` is loading, and default multi-line fallback when empty.
- **Verification (`tests/LoadingScreen.test.tsx`, `tests/WorkProcessSection.test.tsx`, `tests/AboutManagement.test.tsx`, `tests/HomeRedesign.test.tsx`)**:
  - Expanded `tests/LoadingScreen.test.tsx` (`10` tests) and `tests/WorkProcessSection.test.tsx` (`4` tests), and updated `tests/AboutManagement.test.tsx` and `tests/HomeRedesign.test.tsx` to cover `workProcessTitle` persistence and rendering (`29` test files, `145` total tests).
  - Verified `tests/LoadingScreen.test.tsx` (`10/10`), `tests/WorkProcessSection.test.tsx` (`4/4`), `tests/AboutManagement.test.tsx` (`7/7`), `tests/HomeRedesign.test.tsx` (`8/8`), `tests/SkeletonLoading.test.tsx` (`6/6`), and `npm run build` (`tsc && vite build` passed).

---

## 37. CMS JWT Expiration Hardening & Clean 401 Session Handling

- **Client-Side JWT Expiration Detection (`src/utils/jwt.ts`, `src/cms/auth.ts`, `src/cms/components/ProtectedRoute.tsx`)**:
  - Added [`isJwtExpired`](file:///Users/valentinojehaut/Documents/GitHub/my-portfolio/src/utils/jwt.ts#L14-L35) and [`clearStoredAuthTokens`](file:///Users/valentinojehaut/Documents/GitHub/my-portfolio/src/utils/jwt.ts#L40-L50) to decode JWT `exp` claims safely on the client and prune stale auth storage keys (`cms-auth-token`, `cms-user`, `authToken`, `token`, `jwt`).
  - Updated `AuthService.isAuthenticated()` to automatically clear expired tokens and return `false`, eliminating stale `/cms/login` → `/cms/dashboard` redirect loops and preventing [`ProtectedRoute`](file:///Users/valentinojehaut/Documents/GitHub/my-portfolio/src/cms/components/ProtectedRoute.tsx) from mounting protected views with an expired token.
- **Pre-Flight Request & Expired Redirect Interceptors (`src/services/api.ts`, `src/cms/pages/Login.tsx`)**:
  - Updated `ApiService`'s Axios request interceptor to clear expired tokens before sending requests instead of attaching an expired `Authorization: Bearer ...` header.
  - Updated the `401` / `TOKEN_EXPIRED` response interceptor to redirect CMS pages to `/cms/login?reason=expired` and show `"Your session has expired. Please sign in again."` on `Login.tsx`.
- **Clean Server `401` Handling (`server/middleware/auth.js`)**:
  - Updated `authMiddleware` to log expected `TokenExpiredError`, `JsonWebTokenError`, and `NotBeforeError` rejections as single-line `console.warn` entries and return structured `401` payloads (`code: 'TOKEN_EXPIRED'` / `'INVALID_TOKEN'`), reserving `console.error` for unexpected `500` errors.
- **Verification (`tests/authExpiration.test.ts`)**:
  - Created `tests/authExpiration.test.ts` (4 tests covering `isJwtExpired`, `AuthService.isAuthenticated()` cleanup, `clearStoredAuthTokens()`, and `authMiddleware` `401 TOKEN_EXPIRED` without `console.error` stack traces).
  - Verified targeted auth & serverless suites (`5/5` files, `22/22` tests), full Vitest suite (`30` test files, `149` total tests; `148` passing with 1 pre-existing unrelated section-order mismatch in `tests/App.test.tsx`), and `npm run build` (`tsc && vite build`).

---

## 38. Files Created, Modified, or Removed

| File | Status | Description |
| :--- | :--- | :--- |
| `src/utils/jwt.ts`, `tests/authExpiration.test.ts` | Created | Client JWT `exp` validation / storage cleanup helpers (`isJwtExpired`, `clearStoredAuthTokens`) and 4 unit/middleware tests (`30 test files, 149 tests`). |
| `src/cms/auth.ts`, `src/services/api.ts`, `src/cms/components/ProtectedRoute.tsx`, `src/cms/pages/Login.tsx`, `server/middleware/auth.js` | Modified | Expired JWT pruning on auth check and Axios request interceptor, `?reason=expired` login notice, and clean `401 TOKEN_EXPIRED` `console.warn` handling in `authMiddleware`. |
| `src/components/LoadingScreen.tsx`, `src/index.css` | Modified | Added native `<progress>` bar, `tabular-nums` percentage readout, hybrid milestone + trickle progress, `allSettledWithProgress` helper, and `.preloader-progress` CSS rules. |
| `src/App.tsx`, `src/pages/PortfolioDetail.tsx` | Modified | Wired `allSettledWithProgress` request milestone tracking into `<LoadingScreen />`. |
| `server/models/About.js`, `server/routes/about.js`, `src/services/api.ts`, `src/cms/apiStorage.ts`, `src/cms/pages/AboutManagement.tsx`, `src/components/WorkProcessSection.tsx`, `src/pages/Home.tsx` | Modified | Added CMS-editable `workProcessTitle` field in About Management and wired it into `<section id="process">` (`WorkProcessSection`). |
| `tests/LoadingScreen.test.tsx`, `tests/WorkProcessSection.test.tsx`, `tests/AboutManagement.test.tsx`, `tests/HomeRedesign.test.tsx`, `CHANGES_SUMMARY.md`, `CMS_STATUS.md`, `DOCUMENTATION_MONO.md`, `PORTFOLIO_DOCUMENTATION.md` | Modified | Added preloader progress and `workProcessTitle` tests (`145` total tests across `29` files) and updated documentation. |
| `src/utils/cmsCache.ts`, `server/utils/responseCache.js`, `tests/performanceAndGSAP.test.tsx` | Created | Client two-tier SWR cache + in-flight deduplication (`cmsCache.ts`), server in-memory cache / `execLean` / `Cache-Control` helpers (`responseCache.js`), and 7 Vitest tests (`29 test files, 141 tests`). |
| `src/utils/gsapAnimations.ts`, `src/utils/contentMigration.ts`, `index.html` | Modified | Upgraded hydration-safe GSAP choreography, card/button/tab/table/stat micro-interactions, Cloudinary responsive `srcSet` & rich-HTML media lazy attributes, and Cloudinary `preconnect` hint. |
| `src/cms/apiStorage.ts`, `src/services/api.ts`, `src/App.tsx`, `src/pages/Home.tsx`, `PortfolioPage.tsx`, `PortfolioDetail.tsx`, `BlogPage.tsx`, `BlogDetail.tsx` | Modified | Wired SWR caching, `peekCached*` instant route hydration, mutation cache invalidation, `/cms` admin cache bypass, responsive Cloudinary `srcSet` attributes, and GSAP filter/reveal hooks. |
| `src/components/HeroProjectStrip.tsx`, `ProjectCard.tsx`, `BlogCard.tsx`, `WorkProcessSection.tsx`, `ExperienceEducationSection.tsx`, `PortfolioTable.tsx`, `FloatingNavigation.tsx`, `ScrollProgressBar.tsx`, `Footer.tsx` | Modified | Added hero slide `fetchPriority` / lazy-loading discipline, GSAP image reveals, direction-aware step/tab transitions, smooth table preview glide, mobile dock entrance, compositor `scaleX` progress bar, and footer cache hydration. |
| `server/index.js`, `server/routes/*.js` (`about`, `blog`, `education`, `experiences`, `portfolio`, `roles`, `socialLinks`, `techTools`, `workProcess`) | Modified | Wired server-side LayerBase response cache, `execLean()`, `Cache-Control` SWR headers, mutation cache invalidation, and `setImmediate` deferred startup skill sync. |
| `CHANGES_SUMMARY.md`, `PORTFOLIO_DOCUMENTATION.md`, `DOCUMENTATION_MONO.md`, `CMS_STATUS.md` | Modified | Documented GSAP micro-interaction system, LayerBase SWR + server caching architecture, Cloudinary responsive asset delivery, updated file trees, and verified 29-suite / 141-test metrics. |
| `src/components/Skeleton.tsx`, `tests/SkeletonLoading.test.tsx` | Created | Reusable `aria-busy`/`aria-hidden` skeleton components, `ProgressiveImageFrame` media shimmer, and 6 Vitest tests for database skeleton states and hidden scrollbar rules (`28 test files, 134 tests`). |
| `src/App.tsx`, `vite.config.ts` | Modified | Added `React.lazy` + `<Suspense>` route/CMS splitting, `resolveManualChunk` (`vendor-react`, `vendor-prosemirror`, `vendor-tiptap`, `vendor-gsap`, `vendor-utils`) eliminating >500 kB chunk warnings, and `CVModal` skeleton gating. |
| `src/pages/Home.tsx`, `PortfolioPage.tsx`, `BlogPage.tsx`, `PortfolioDetail.tsx`, `BlogDetail.tsx` | Modified | Replaced static initial data with loading skeletons (`Skeleton.tsx`) while fetching live database assets and added image-load shimmer while preserving `<LoadingScreen />`. |
| `src/components/ProjectCard.tsx`, `BlogCard.tsx`, `HeroProjectStrip.tsx`, `WorkProcessSection.tsx`, `ExperienceEducationSection.tsx`, `CVModal.tsx`, `Footer.tsx`, `src/index.css`, `src/App.css`, `tests/HomeRedesign.test.tsx` | Modified | Wired `isLoading` skeleton states, progressive image shimmer, `HeroProjectStrip` `isLoading` observer/tooltip re-binding, global `scrollbar-width: none` + WebKit fallback, and updated async Home test expectations. |
| :--- | :--- | :--- |
| `server/utils/errorHandler.js`, `src/cms/utils/errorUtils.ts`, `src/cms/components/CMSStatusBanner.tsx`, `tests/CMSErrorStates.test.tsx` | Created | Unified backend Mongoose/route error formatter (`handleRouteError`), frontend CMS error parser (`parseCMSError`), reusable `CMSStatusBanner`/`CMSFieldError` UI components, and error-state tests (`27 test files, 128 tests`). |
| `server/models/Experience.js`, `server/routes/*.js` (`about`, `blog`, `contact`, `education`, `experiences`, `portfolio`, `roles`, `socialLinks`, `techTools`, `workProcess`) | Modified | Expanded `Experience` description limit to `20000` characters and standardized HTTP `400`/`500` structured `errors` + `fieldErrors` JSON responses across all CMS routes. |
| `src/cms/pages/*` (`ExperienceManagement`, `EducationManagement`, `PortfolioManagement`, `BlogManagement`, `AboutManagement`, `WorkProcessManagement`, `SocialLinksManagement`, `RolesManagement`, `TechToolsManagement`, `ContactEntries`, `Dashboard`, `Login`), `src/cms/auth.ts` | Modified | Integrated `parseCMSError`, `CMSStatusBanner` (with `Retry`/`Dismiss`), inline `CMSFieldError` states, `Dashboard` partial/total failure handling, and detailed login error reporting (`AuthService.loginWithDetails`). |
| `PORTFOLIO_DOCUMENTATION.md`, `DOCUMENTATION_MONO.md`, `CMS_STATUS.md`, `CHANGES_SUMMARY.md` | Modified | Documented database migration from MongoDB Atlas to LayerBase (DocumentDB 1.0.0), CMS-wide error architecture, updated file trees, and verified 27-suite / 128-test metrics. |
| :--- | :--- | :--- |
| `src/services/api.ts`, `vite.config.ts`, `.env`, `.env.example` | Modified | Added `resolveApiBaseUrl()`, sanitized `APP_URL`, enabled Vite LAN host + `/api` proxy, and removed `localhost:5001` / placeholder API URL leaks from production builds. |
| `api/serverless.js`, `server/index.js` | Modified | Added in-flight `cachedPromise` connection pooling, stripped `/api` path normalization, LAN / `*.vercel.app` CORS rules, and live MongoDB `readyState` health reporting on `GET /api/health`. |
| `index.html`, `src/components/LoadingScreen.tsx` | Modified | Added `<meta name="theme-color" content="#f8f8fa" />` and unmounted `<LoadingScreen />` cleanly after its 500ms `ease-in-out` fade-out completes to keep iPhone top/bottom bars light. |
| `tests/LoadingScreen.test.tsx`, `tests/serverlessSocialLinks.test.ts` | Modified | Added tests for `LoadingScreen` DOM unmounting, `resolveApiBaseUrl()`, `/api/health` DB status, and stripped `/api` prefix routing (`26 test files, 122 tests`). |
| `src/components/LoadingScreen.tsx`, `src/cms/pages/SocialLinksManagement.tsx`, `server/models/SocialLink.js`, `server/routes/socialLinks.js`, `server/data/defaultSocialLinks.js` | Created | Brand-blue `<LoadingScreen />` overlay (`/favicon.ico` + `ease-in-out` fade) and full-stack Social Links CRUD module, Mongoose schema, Express/Vercel API router (`/api/social-links`), and default links seed. |
| `tests/LoadingScreen.test.tsx`, `tests/SocialLinksManagement.test.tsx`, `tests/serverlessSocialLinks.test.ts` | Created | Unit, component, and HTTP integration tests covering `<LoadingScreen />`, CMS Social Links management, and `/api/social-links` serverless endpoints. |
| `server/models/About.js`, `server/routes/about.js`, `server/index.js`, `api/serverless.js`, `server/scripts/initDatabase.js` | Modified | Extended `About` schema/routes with 17 optional identity & site-copy fields, mounted `/api/social-links`, and added default Social Links seeding. |
| `src/types/portfolio.ts`, `src/data/portfolioData.ts`, `src/services/api.ts`, `src/cms/apiStorage.ts` | Modified | Added `CMSSocialLink`, `mapCMSSocialLinkToView`, social links API/storage methods, and extended `AboutData` fields. |
| `src/App.tsx`, `src/cms/components/CMSLayout.tsx`, `src/cms/pages/AboutManagement.tsx`, `src/cms/pages/Dashboard.tsx` | Modified | Added `/cms/social-links` route & `Social Links` dropdown entry, extended About/Site Copy form sections, integrated `<LoadingScreen />`, and wired all 9 CMS collections into `Dashboard.tsx`. |
| `src/pages/Home.tsx`, `PortfolioDetail.tsx`, `BlogDetail.tsx`, `src/components/WorkProcessSection.tsx`, `ExperienceEducationSection.tsx`, `CVModal.tsx`, `Footer.tsx` | Modified | Connected remaining frontend copy, custom role ordering, company logos, full CV education list, independent Footer CMS hydration, and `<LoadingScreen />` transitions. |
| `tests/CVModal.test.tsx`, `tests/AboutManagement.test.tsx`, `tests/HomeRedesign.test.tsx` | Modified | Verified full `educationList` rendering, dynamic site-copy editing, and CMS-driven Homepage sections (`26 test files, 116 tests`). |
| `src/cms/pages/WorkProcessManagement.tsx`, `server/models/WorkProcess.js`, `server/routes/workProcess.js`, `server/data/defaultWorkProcessSteps.js` | Created | Full-stack Work Process CRUD module, Mongoose schema, Express/Vercel API router (`/api/work-process`), and default 6-step seed data. |
| `tests/WorkProcessManagement.test.tsx`, `tests/serverlessWorkProcess.test.ts` | Created | Unit, component, and HTTP integration tests covering CMS Work Process management and `/api/work-process` serverless endpoints. |
| `tailwind.config.cjs`, `index.html`, `src/index.css` | Modified | Locked DaisyUI v5 to `['light --default']` and enforced `data-theme="light"` / `color-scheme: light` to stop OS dark-mode CSS leakage. |
| `src/pages/DesignSystemPage.tsx`, `src/data/portfolioData.ts`, `src/components/WorkProcessSection.tsx`, `src/pages/Home.tsx`, `src/types/portfolio.ts`, `src/services/api.ts`, `src/cms/apiStorage.ts`, `src/App.tsx` | Modified | Added `hellodani.co` & `marijanapav.com` inspirations, 6-step `Development` Work Process copy/state wiring, direct Cloudinary `uploadProfileImage`, `/cms/work-process` route, and defensive `Home` fetching. |
| `src/cms/components/CMSLayout.tsx`, `WYSIWYGEditor.tsx`, `AIPortfolioModal.tsx`, `src/cms/pages/Login.tsx`, `AboutManagement.tsx`, `ExperienceManagement.tsx`, `BlogManagement.tsx`, `EducationManagement.tsx`, `PortfolioManagement.tsx`, `RolesManagement.tsx`, `TechToolsManagement.tsx`, `AITest.tsx` | Modified | Added top-level `Work Process` CMS navigation, eliminated dark-on-dark `base-*` classes across CMS forms/cards, and rebuilt `AboutManagement` full-box clickable/drag-and-drop staged portrait uploads. |
| `server/index.js`, `api/serverless.js`, `server/scripts/initDatabase.js`, `server/config/cloudinary.js`, `server/routes/upload.js` | Modified | Mounted `/api/work-process`, added Work Process initialization seeding, expanded `uploadProfile` Multer limit to 10MB, and wrapped `/api/upload/profile` errors cleanly. |
| `tests/App.test.tsx`, `tests/WorkProcessSection.test.tsx`, `tests/AboutManagement.test.tsx` | Modified | Verified Design System references, 6-step Work Process keyboard/CMS rendering, light-mode CMS theme lock, and staged profile image click/drag/drop validation. |
| :--- | :--- | :--- |
| `src/components/FloatingNavigation.tsx`, `Footer.tsx`, `HeroProjectStrip.tsx`, `ProjectCard.tsx`, `BlogCard.tsx`, `WorkProcessSection.tsx`, `EditorialCarousel.tsx`, `CVModal.tsx`, `ExperienceEducationSection.tsx`, `PortfolioFilterControls.tsx`, `MobileFilterDialog.tsx`, `PortfolioTable.tsx`, `Icons.tsx`, `ImagePlaceholder.tsx` | Created | Editorial UI components consolidated under `src/components/`, including pill nav with `.dock-item-primary` Résumé CTA, swipeable all-project `16:9` hero carousel with toggletip, accessible tab sections, mobile filter `<dialog>`, and responsive portfolio table. |
| `src/data/portfolioData.ts`, `src/types/portfolio.ts`, `src/types/polyfills.d.ts` | Created | Unified portfolio/blog/experience/education/tech types, static fallback datasets, and CMS adapter mappers. |
| `src/utils/dateFormat.ts`, `gsapAnimations.ts`, `tooltipPolyfills.ts`, `viewTransitions.ts` | Created | Timezone-safe ISO formatting & end-date sorting, reduced-motion GSAP hooks, conditional popover/`interestfor` polyfill loader, and SPA View Transition navigation helper. |
| `src/pages/DesignSystemPage.tsx` | Created | Editorial design-system reference route (`/design-system`). |
| `tests/FloatingNavigation.test.tsx`, `CVModal.test.tsx`, `WorkProcessSection.test.tsx`, `EditorialCarousel.test.tsx`, `PortfolioPage.test.tsx`, `BlogPage.test.tsx`, `HomeRedesign.test.tsx`, `dateFormat.test.ts` | Created | Automated Vitest test suites covering navigation, native dialogs, keyboard tabs, carousels, filtering, sorting, ISO dates, `16:9` media, and >6 hero marquee projects. |
| `index.html`, `tailwind.config.cjs`, `src/index.css`, `src/App.css`, `src/App.tsx`, `package.json`, `.gitignore` | Modified | Loaded Plus Jakarta Sans, added editorial color tokens, view-transition/container-table/tooltip/dock CSS, `.portfolio-markdown`/`.wysiwyg-content` light code overrides, GSAP/polyfill dependencies, and `valentinojehaut@gmail.com` / route integration. |
| `src/pages/Home.tsx`, `PortfolioPage.tsx`, `PortfolioDetail.tsx`, `BlogPage.tsx`, `BlogDetail.tsx`, `src/others/greeting.tsx` | Modified | Integrated redesigned editorial views, sticky portfolio detail left column, dynamic time-of-day greeting, Grid/Table switcher, mobile filter dialog, and descending end-date sorting. |
| `src/components/ImageLightboxModal.tsx`, `PasswordProtectionModal.tsx`, `ScrollProgressBar.tsx`, `server/routes/education.js` | Modified | Migrated modals to `<dialog closedby="any">` with autofill attrs and latest-end-date-first backend sorting on `GET /api/education`. |
| `src/cms/components/WYSIWYGEditor.tsx`, `src/cms/pages/BlogManagement.tsx`, `PortfolioManagement.tsx`, `EducationManagement.tsx`, `ExperienceManagement.tsx`, `Login.tsx` | Modified | Added IME composition `Enter` guards, login autofill attributes, ISO month/year formatting, and end-date descending ordering. |
| `tests/App.test.tsx`, `PortfolioDetail.test.tsx`, `blog.test.tsx`, `portfolio.test.tsx`, `portfoliocard.test.tsx`, `publicFormatting.test.tsx`, `setup.ts`, `techToolAutoSync.test.tsx` | Modified | Updated JSDOM polyfills and migrated legacy `src/sections` assertions onto consolidated `src/components` and `src/pages`, plus inline/`<pre>` code and 16:9 hero assertions. |
| `src/sections/*`, `src/hook/useHorizontalScroll.tsx`, `src/hook/useScrollPosition.tsx` | Removed | Removed legacy pre-redesign section folders and unused scroll hooks after consolidating UI components into `src/components/`. |
| `CHANGES_SUMMARY.md`, `PORTFOLIO_DOCUMENTATION.md`, `DOCUMENTATION_MONO.md` | Modified | Synchronized architecture trees, changelog sections (25–30), tech stack, testing metrics (21 files / 93 tests), and developer ports/guides as of Nov 15, 2026. |
| `server/services/aiService.js` | Modified | Removed static fallback key literal; strictly relies on `process.env.DEEPSEEK_API_KEY`. |
| `server/routes/ai.js` | Modified | Updated `hasApiKey` status check to evaluate `process.env.DEEPSEEK_API_KEY` without fallbacks. |
| `src/services/ai.ts` | Modified | Removed `apiKey` property from `OPENCODE_AI_CONFIG`. |
| `src/utils/aiHelpers.ts` | Modified | Removed `apiKey` property from `AI_MODEL_CONFIG`. |
| `.env.example` | Modified | Replaced active key literal with generic placeholder. |
| `tests/aiHelpers.test.ts` | Modified | Updated test assertions to verify client configs never expose `apiKey`. |
| `src/App.css` | Modified | Added root `overflow-x: clip`, `:not(pre) > code` wrapping, `pre` preservation, table/media overflow, and `a:not(.btn)` breaking. |
| `src/sections/blog/blog.tsx` | Modified | Elevated filter bar (`z-30`), tag anchor (`z-40`), grid (`z-10`), added test IDs, and styled year filter with `#00BAFE`. |
| `src/pages/BlogDetail.tsx` | Modified | Added `min-w-0` to flex child `<main>` and `overflow-x-clip` to article content body. |
| `src/pages/PortfolioDetail.tsx` | Modified | Added `w-full min-w-0` to wrappers and `overflow-x-clip` to markdown details container. |
| `tests/blog.test.tsx` | Modified | Added assertions for filter bar `z-30`, tag anchor `z-40`, grid `z-10`, `#00BAFE` year pills, and article containment. |
| `tests/PortfolioDetail.test.tsx` | Modified | Verified that `<ScrollProgressBar>` maintains `sticky` positioning and is not inside an `overflow-hidden` container. |
| `api/serverless.js` | Modified | Imported and mounted `/api/blog` and `/api/blogs`, added latched non-blocking skills migration. |
| `server/index.js` | Modified | Mounted `/api/blogs` compatibility alias alongside `/api/blog`. |
| `server/models/Blog.js` | Modified | Added `mongoose.models?.Blog` recompilation guard. |
| `server/models/*.js` | Modified | Added `mongoose.models?.ModelName` compilation safety guards across all Mongoose models. |
| `tests/setup.ts` | Modified | Guarded DOM-specific polyfills with `typeof document !== 'undefined'` for Node test compatibility. |
| `tests/serverlessBlog.test.ts` | Created | Automated integration tests for serverless blog routes, CORS preflight, and auth middleware. |
| `public/placeholder-tech.svg` | Created | Vector placeholder icon for draft auto-provisioned skills. |
| `server/models/Blog.js` | Created | Mongoose schema for blog posts with category enum, tags, slug, and pre-save hook. |
| `server/models/TechTool.js` | Modified | Added `isPublished: { type: Boolean, default: true }`. |
| `server/utils/skillMigration.js` | Created | Reusable, atomic portfolio skills migration module with case-insensitive bulkWrite. |
| `server/scripts/syncExistingPortfolioSkills.js` | Created | Standalone CLI script for migrating uncataloged skills across all existing portfolios. |
| `server/routes/blog.js` | Created | CRUD routes for blogs with dual ID/slug lookup, filter, sorting, and asset cleanup. |
| `server/routes/techTools.js` | Modified | Added `?published=true` filter and `POST /api/tech-tools/sync-from-portfolios`. |
| `server/routes/portfolio.js` | Modified | Imported `TechTool` and added atomic `syncUncatalogedSkills` ($setOnInsert). |
| `server/index.js` | Modified | Mounted `blogRoutes` and triggers non-blocking skill migration upon DB connection. |
| `src/services/api.ts` | Modified | Added `syncSkillsFromPortfolios`, `getTechTools(publishedOnly)`, and blog CRUD methods. |
| `src/cms/apiStorage.ts` | Modified | Added `syncSkillsFromPortfolios`, `BlogItem` interface, and blog methods. |
| `src/cms/components/WYSIWYGEditor.tsx` | Modified | Fixed TipTap attribute stripping, added white button styling, trailing paragraph, and modal scrolling. |
| `src/cms/components/CMSLayout.tsx` | Modified | Added "Blogs & News" navigation menu item. |
| `src/cms/pages/BlogManagement.tsx` | Created | Admin dashboard for blog posts with WYSIWYG editor and Cloudinary upload. |
| `src/cms/pages/TechToolsManagement.tsx` | Modified | Added "Sync Skills from Portfolios" button, draft badge, and `isPublished` toggle. |
| `src/cms/pages/PortfolioManagement.tsx` | Modified | Reloads tech tools after saving to sync auto-provisioned tool IDs. |
| `src/sections/skills/skills.tsx` | Modified | Queries published-only tools; implemented `duplicateToFill` with compound keys. |
| `src/sections/skills/logocard.tsx` | Modified | Added `onError` fallback on image tag. |
| `src/sections/portfolios/portfolio.tsx` | Modified | Redesigned two-row filter bar, real-time search, null-safe filtering, 0-match empty state, elevated stacking context (z-30), #00BAFE selected year pill, and CMS badge color synchronization for role tabs. |
| `src/sections/blog/blogcard.tsx` | Created | Public blog card component with canonical `/blogs/:id` detail links. |
| `src/sections/blog/blog.tsx` | Created | Dynamic category pills, homepage decoupling, search suppression, and CTA button. |
| `src/pages/BlogPage.tsx` | Created | Public blog archive page at `/blogs`. |
| `src/pages/BlogDetail.tsx` | Created | Public article reading view with canonical `/blogs` back navigation. |
| `src/pages/Home.tsx` | Modified | Embedded `<BlogSection limit={3} />` with automatic empty section suppression. |
| `src/sections/nav/nav.tsx` | Modified | Updated `isSubpage` to handle `/blogs` routes. |
| `src/App.css` | Modified | Added scoped white text and text-decoration override for portfolio embed buttons. |
| `src/App.tsx` | Modified | Registered canonical `/blogs` route with `/blog` redirect. |
| `tests/blog.test.tsx` | Created | Automated tests for category omission, homepage mode, "See More Blogs" CTA, and 404. |
| `tests/BlogManagement.test.tsx` | Created | Automated tests for CMS blog CRUD operations and image upload. |
| `tests/techToolAutoSync.test.tsx` | Created | Automated tests for skills migration, CMS sync button, and draft badge isolation. |
| `tests/App.test.tsx` | Modified | Verified `#blog` inclusion in hierarchy and omission when empty. |
| `tests/WYSIWYGEditor.test.tsx` | Modified | Verified portfolio embed modal filtering of draft items and round-trip HTML serialization. |
| `tests/portfolio.test.tsx` | Modified | Verified two-row filter bar, real-time search input, 0-match empty state, #00BAFE year pill, and role badge color styles. |
| `README.md` | Modified | Updated feature highlights and primary documentation cross-references. |
| `WARP.md` | Modified | Updated architecture, models, routes, database collections, and dev port 5001. |
| `PORTFOLIO_DOCUMENTATION.md` | Modified | Synchronized React 19/Vite tech stack, project tree, Blog module, two-row filter bar, and endpoints. |
| `DOCUMENTATION_MONO.md` | Modified | Synchronized mono-documentation schemas, collections, project structure, and API routes. |
| `CMS_STATUS.md` | Modified | Documented latest milestones, blog features, portfolio embed persistence, and filter color styling. |
| `tsconfig.json` | Modified | Added `"tests"` to `"include"`. |
| `src/components/CursorInverter/*` | Removed | Removed non-native cursor components. |


