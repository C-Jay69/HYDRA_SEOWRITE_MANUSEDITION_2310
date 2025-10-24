# HYDRASKRIPT v2.1 Deployment Guide

This guide provides instructions for setting up and deploying the enhanced HYDRASKRIPT application, including the new image generation, audiobook, and style learning features.

## 1. Prerequisites

Before you begin, ensure you have the following installed:

*   **Python 3.9+**
*   **Node.js 16+**
*   **PostgreSQL**
*   **Git**

## 2. Environment Setup

### 2.1. Clone the Repository

```bash
git clone https://github.com/C-Jay60/HYDRASKRIPT_2210_v2.0.git
cd HYDRASKRIPT_2210_v2.0
```

### 2.2. Backend Setup

1.  **Create a virtual environment:**

    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```

2.  **Install Python dependencies:**

    ```bash
    pip install -r backend/requirements.txt
    ```

3.  **Set up the PostgreSQL database:**

    *   Create a new PostgreSQL database and user.
    *   Run the schema setup script:

        ```bash
        psql -U your_username -d your_database -a -f backend/database/schema.sql
        ```

4.  **Configure environment variables:**

    Create a `.env` file in the `backend` directory and add the following variables:

    ```
    DATABASE_URL=postgresql://your_username:your_password@localhost/your_database
    JWT_SECRET_KEY=your_jwt_secret_key
    STRIPE_SECRET_KEY=your_stripe_secret_key
    FAL_KEY=your_fal_api_key
    FISH_AUDIO_API_KEY=your_fish_audio_api_key
    AUDIO_OUTPUT_DIR=/app/audio_output
    ```

### 2.3. Frontend Setup

1.  **Navigate to the frontend directory:**

    ```bash
    cd frontend
    ```

2.  **Install Node.js dependencies:**

    ```bash
    npm install
    ```

## 3. Running the Application

### 3.1. Start the Backend Server

Navigate to the `backend` directory and run:

```bash
uvicorn main_server:app --reload --port 8000
```

### 3.2. Start the Frontend Development Server

Navigate to the `frontend` directory and run:

```bash
npm start
```

The application will be available at `http://localhost:3000`.

## 4. New Feature Configuration

### 4.1. Image Generation

*   The `FAL_KEY` environment variable must be set for image generation to work. This key is for the `fal.ai` service.
*   Generated images are stored in the `/app/generated_images` directory by default. This can be configured in `enhanced_book_generator.py`.

### 4.2. Audiobook Generation

*   The `FISH_AUDIO_API_KEY` environment variable must be set for audiobook generation. This is a placeholder for the actual Fish Audio API key.
*   The `AUDIO_OUTPUT_DIR` environment variable specifies where generated audio files are stored.
*   The frontend UI for audiobook generation is available at the `/audiobook` route.

### 4.3. Style Learning

*   The style learning feature uses the AI service, so no additional API keys are required.
*   Learned style profiles are stored in the `/app/learned_styles` directory.
*   The frontend UI for style learning is available at the `/style-learning` route.

## 5. Production Deployment

For production deployment, it is recommended to:

*   Use a production-grade web server like Gunicorn for the backend.
*   Build the frontend for production (`npm run build`) and serve the static files.
*   Use a managed database service.
*   Set up a reverse proxy (e.g., Nginx) to handle requests to the backend and frontend.

