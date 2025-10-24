# HYDRASKRIPT v2.1 Feature Testing Plan

This document outlines the testing strategy for the three new features implemented in HYDRASKRIPT:
1.  **Enhanced Image Generation**
2.  **Complete Audiobook Generation**
3.  **Advanced Writing Style Learning**

## 1. Enhanced Image Generation Testing

### 1.1. Unit Tests (Simulated)

*   **`test_calculate_chapter_breakdown_for_kids_story`**: Verify that `calculate_chapter_breakdown` correctly sets `requires_images` to `True` and calculates `images_per_chapter` for `kids_story` and `picture_book`.
*   **`test_calculate_chapter_breakdown_for_coloring_book`**: Verify that `calculate_chapter_breakdown` correctly sets `requires_images` to `True` and calculates `images_per_chapter` for `coloring_book`.
*   **`test_generate_scene_descriptions_for_kids_story`**: Verify that `_generate_scene_descriptions` produces a list of scene descriptions for a kids story.
*   **`test_generate_scene_descriptions_for_coloring_book`**: Verify that `_generate_scene_descriptions` produces a list of subjects for a coloring book.
*   **`test_download_image`**: Verify that the `_download_image` function correctly downloads and saves an image from a URL.

### 1.2. Integration Tests (Simulated)

*   **`test_generate_book_with_images_for_kids_story`**: Verify that the `generate_book_with_images` function successfully generates a kids story with text and images. Check that the number of images matches the number of chapters.
*   **`test_generate_book_with_images_for_coloring_book`**: Verify that the `generate_book_with_images` function successfully generates a coloring book with the correct number of pages and images, and no text content.
*   **`test_main_server_integration_for_kids_story`**: Simulate a request to the `/ai/generate-book` endpoint with a `kids_story` book type and verify that the `enhanced_book_generator` is called.
*   **`test_main_server_integration_for_coloring_book`**: Simulate a request to the `/ai/generate-book` endpoint with a `coloring_book` book type and verify that the `enhanced_book_generator` is called.

## 2. Complete Audiobook Generation Testing

### 2.1. Unit Tests (Simulated)

*   **`test_process_document_for_audiobook_txt`**: Verify that `process_document_for_audiobook` correctly extracts text from a `.txt` file.
*   **`test_process_document_for_audiobook_pdf`**: Verify that `process_document_for_audiobook` correctly extracts text from a `.pdf` file.
*   **`test_process_document_for_audiobook_docx`**: Verify that `process_document_for_audiobook` correctly extracts text from a `.docx` file.
*   **`test_get_available_voices`**: Verify that `get_available_voices` returns the correct voice options for a given language.

### 2.2. Integration Tests (Simulated)

*   **`test_generate_audiobook_from_text`**: Verify that `generate_audiobook_from_text` successfully generates an audiobook from a string of text.
*   **`test_generate_audiobook_from_document`**: Verify that `generate_audiobook_from_document` successfully generates an audiobook from an uploaded document.
*   **`test_api_endpoints`**: Simulate requests to the following API endpoints and verify the expected responses:
    *   `POST /api/audiobook/generate`
    *   `GET /api/audiobook/progress/{project_id}`
    *   `GET /api/audiobook/voices`
    *   `POST /api/audiobook/upload-and-generate`
    *   `GET /api/audiobook/download/{project_id}`

### 2.3. Frontend Tests (Simulated)

*   **`test_audiobook_generator_ui_renders`**: Verify that the `AudiobookGenerator` component renders correctly.
*   **`test_file_upload`**: Simulate a file upload and verify that the UI updates correctly.
*   **`test_generate_audiobook_button_click`**: Simulate a click on the "Generate Audiobook" button and verify that the API request is sent and the UI enters a loading state.
*   **`test_progress_polling`**: Verify that the UI polls for progress and updates the progress bar.
*   **`test_download_button`**: Verify that the download button appears after generation is complete and that it opens the correct URL.

## 3. Advanced Writing Style Learning Testing

### 3.1. Unit Tests (Simulated)

*   **`test_analyze_writing_sample`**: Verify that `analyze_writing_sample` correctly analyzes a text sample and saves a style profile.
*   **`test_get_style_profile`**: Verify that `get_style_profile` retrieves a saved style profile.
*   **`test_get_famous_authors`**: Verify that `get_famous_authors` returns the list of pre-configured famous authors.

### 3.2. Integration Tests (Simulated)

*   **`test_generate_with_learned_style`**: Verify that `generate_with_style` can generate content using a newly learned style.
*   **`test_generate_with_famous_author_style`**: Verify that `generate_with_style` can generate content using a pre-configured famous author style.
*   **`test_api_endpoints`**: Simulate requests to the following API endpoints and verify the expected responses:
    *   `POST /api/style/analyze`
    *   `POST /api/style/generate`
    *   `GET /api/style/famous-authors`
    *   `GET /api/style/learned-styles`
    *   `GET /api/style/profile/{style_id}`

### 3.3. Frontend Tests (Simulated)

*   **`test_style_learning_ui_renders`**: Verify that the `StyleLearning` component renders correctly.
*   **`test_file_upload_for_style_learning`**: Simulate a file upload for style learning and verify that the UI updates.
*   **`test_analyze_style_button_click`**: Simulate a click on the "Analyze Writing Style" button and verify that the API request is sent and the analysis is displayed.
*   **`test_generate_with_style_ui`**: Verify that the "Generate with Style" tab works correctly, allowing selection of famous or learned styles and generating content.

