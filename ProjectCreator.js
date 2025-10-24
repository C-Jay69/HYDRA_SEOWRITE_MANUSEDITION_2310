import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { UserContext } from '../App';

function ProjectCreator() {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState('prompt');
  const [loading, setLoading] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  
  // State for fetched configurations
  const [bookTypes, setBookTypes] = useState({});
  const [writingStyles, setWritingStyles] = useState({});
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    book_type: 'novel',
    page_count: 250,
    target_language: 'en',
    content: '',
    prompt: '',
    writing_style: 'engaging'
  });
  
  const [uploadedFile, setUploadedFile] = useState(null);

  const languages = {
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    zh: 'Chinese (Mandarin)',
    hi: 'Hindi',
    ja: 'Japanese'
  };

  // Fetch book types and writing styles on mount
  useEffect(() => {
    fetchConfigurations();
  }, []);

  // Update page count when book type changes
  useEffect(() => {
    if (bookTypes[formData.book_type]) {
      const bookTypeConfig = bookTypes[formData.book_type];
      setFormData(prev => ({
        ...prev,
        page_count: bookTypeConfig.typical_pages
      }));
    }
  }, [formData.book_type, bookTypes]);

  const fetchConfigurations = async () => {
    try {
      setLoadingConfig(true);
      
      // Fetch book types
      const bookTypesResponse = await axios.get('/api/config/book-types');
      if (bookTypesResponse.data.success !== false) {
        setBookTypes(bookTypesResponse.data);
      } else {
        toast.error('Failed to load book types configuration');
      }
      
      // Fetch writing styles
      const stylesResponse = await axios.get('/api/config/writing-styles');
      if (stylesResponse.data.success) {
        setWritingStyles(stylesResponse.data.writing_styles);
      } else {
        toast.error('Failed to load writing styles configuration');
      }
    } catch (error) {
      console.error('Failed to fetch configurations:', error);
      toast.error('Failed to load configuration. Using defaults.');
      
      // Fallback to hardcoded values
      setBookTypes({
        novel: {
          name: 'Novel',
          description: 'Full-length fiction with complex plots',
          min_pages: 90,
          max_pages: 500,
          typical_pages: 250,
          color: 'bg-purple-500',
          page_size: '6x9'
        }
      });
      setWritingStyles({
        engaging: { name: 'Engaging & Accessible', description: 'Clear, conversational tone' }
      });
    } finally {
      setLoadingConfig(false);
    }
  };

  const onDrop = async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setUploadedFile(response.data);
      setFormData(prev => ({
        ...prev,
        content: response.data.extracted_text,
        title: prev.title || file.name.replace(/\.[^/.]+$/, '')
      }));
      
      toast.success('File uploaded and processed successfully!');
    } catch (error) {
      const message = error.response?.data?.detail || 'File upload failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxSize: 25 * 1024 * 1024,
    multiple: false
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePageCountChange = (e) => {
    const value = parseInt(e.target.value) || 0;
    const bookTypeConfig = bookTypes[formData.book_type];
    
    if (bookTypeConfig) {
      // Validate page count
      if (value < bookTypeConfig.min_pages || value > bookTypeConfig.max_pages) {
        toast.warning(`Page count must be between ${bookTypeConfig.min_pages} and ${bookTypeConfig.max_pages} for ${bookTypeConfig.name}`);
      }
    }
    
    setFormData(prev => ({
      ...prev,
      page_count: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Please enter a project title');
      return;
    }

    // Validate page count
    const bookTypeConfig = bookTypes[formData.book_type];
    if (bookTypeConfig && activeTab === 'prompt') {
      if (formData.page_count < bookTypeConfig.min_pages || formData.page_count > bookTypeConfig.max_pages) {
        toast.error(`Page count must be between ${bookTypeConfig.min_pages} and ${bookTypeConfig.max_pages} for ${bookTypeConfig.name}`);
        return;
      }
    }

    if (activeTab === 'prompt' && !formData.prompt.trim()) {
      toast.error('Please enter a prompt for book generation');
      return;
    }

    if (activeTab === 'upload' && !formData.content.trim()) {
      toast.error('Please upload a file or enter content');
      return;
    }

    try {
      setLoading(true);

      const projectData = {
        title: formData.title,
        author: formData.author || '',
        description: formData.description || '',
        genre: formData.book_type, // Using book_type instead of genre
        target_language: formData.target_language,
        voice_style: 'neutral',
        content: activeTab === 'upload' ? formData.content : (uploadedFile?.extracted_text || formData.prompt || '')
      };

      const response = await axios.post('/api/projects', projectData);
      const projectId = response.data.project_id;

      if (activeTab === 'prompt') {
        const generateRequest = {
          project_id: projectId,
          prompt: formData.prompt,
          book_type: formData.book_type,
          page_count: formData.page_count,
          writing_style: formData.writing_style,
          target_language: formData.target_language
        };

        await axios.post('/api/ai/generate-book', generateRequest);
        
        toast.success('Project created! AI generation started.');
        navigate(`/progress/${projectId}`);
      } else {
        toast.success('Project created successfully!');
        navigate(`/project/${projectId}`);
      }

    } catch (error) {
      console.error('Project creation error:', error);
      let message = 'Failed to create project';
      
      if (error.response?.data?.detail) {
        // Handle string errors
        if (typeof error.response.data.detail === 'string') {
          message = error.response.data.detail;
        }
        // Handle validation errors array
        else if (Array.isArray(error.response.data.detail)) {
          message = error.response.data.detail.map(err => {
            if (typeof err === 'string') return err;
            if (err.msg) return `${err.loc ? err.loc.join('.') + ': ' : ''}${err.msg}`;
            return JSON.stringify(err);
          }).join(', ');
        }
        // Handle objects
        else if (typeof error.response.data.detail === 'object') {
          message = JSON.stringify(error.response.data.detail);
        }
      }
      
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingConfig) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading book configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Create New Project</h1>
        <p className="text-gray-600 text-lg">
          Start your book creation journey with AI-powered content generation
        </p>
      </div>

      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('prompt')}
          className={`py-3 px-6 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'prompt'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Generate from Prompt
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`py-3 px-6 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'upload'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Upload Content
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {formData.genre === 'coloring_book' ? 'Image Theme *' : 'Project Title *'}
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={
                  formData.genre === 'coloring_book' 
                    ? "e.g., Exotic Animals, Mandalas, Underwater Scenes, Fantasy Creatures"
                    : "Enter your book title"
                }
                required
                data-testid="project-title-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author Name
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter author name"
                data-testid="author-input"
              />
            </div>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Describe your book project"
              data-testid="description-input"
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Book Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(bookTypes).map(([key, config]) => (
              <div
                key={key}
                onClick={() => setFormData(prev => ({ ...prev, book_type: key }))}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  formData.book_type === key
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                data-testid={`book-type-${key}`}
              >
                <div className={`w-10 h-10 ${config.color || 'bg-blue-500'} rounded-lg mb-3 flex items-center justify-center text-white font-bold`}>
                  {config.name.charAt(0)}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{config.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{config.description}</p>
                <p className="text-xs text-gray-500 font-medium">
                  {config.min_pages}-{config.max_pages} pages • {config.page_size}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Page Count Input - Only show for prompt-based generation */}
        {activeTab === 'prompt' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Page Count</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Desired Number of Pages
                </label>
                <input
                  type="number"
                  name="page_count"
                  value={formData.page_count}
                  onChange={handlePageCountChange}
                  min={bookTypes[formData.book_type]?.min_pages || 1}
                  max={bookTypes[formData.book_type]?.max_pages || 500}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  data-testid="page-count-input"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Valid range for {bookTypes[formData.book_type]?.name || 'this book type'}: {bookTypes[formData.book_type]?.min_pages || 1} - {bookTypes[formData.book_type]?.max_pages || 500} pages
                </p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Estimated word count:</strong> ~{(formData.page_count * (bookTypes[formData.book_type]?.words_per_page || 250)).toLocaleString()} words
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Target Language</h2>
          <select
            name="target_language"
            value={formData.target_language}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            data-testid="language-select"
          >
            {Object.entries(languages).map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </div>

        {activeTab === 'prompt' ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">AI Generation Settings</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Book Prompt *
                </label>
                <textarea
                  name="prompt"
                  value={formData.prompt}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe what kind of book you want to create. Be as detailed as possible..."
                  required
                  data-testid="prompt-input"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Example: "A mystery novel set in Victorian London featuring a detective solving supernatural crimes."
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Writing Style
                </label>
                <select
                  name="writing_style"
                  value={formData.writing_style}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  data-testid="writing-style-select"
                >
                  {Object.entries(writingStyles).map(([key, style]) => (
                    <option key={key} value={key}>
                      {style.name}
                    </option>
                  ))}
                </select>
                {formData.writing_style && writingStyles[formData.writing_style] && (
                  <p className="mt-2 text-sm text-gray-500">
                    {writingStyles[formData.writing_style].description}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {formData.genre === 'audiobook' ? 'Upload Manuscript for Audio Conversion' : 'Upload Content'}
            </h2>
            
            <div className="mb-6">
              <div
                {...getRootProps()}
                className={`p-8 text-center cursor-pointer border-2 border-dashed rounded-lg transition-colors ${
                  isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} data-testid="file-upload-input" />
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-lg font-medium text-gray-900">
                      {isDragActive ? 'Drop your file here' : 
                       formData.genre === 'audiobook' ? 'Upload your book or manuscript' : 'Upload your document'}
                    </p>
                    <p className="text-gray-600">
                      {formData.genre === 'audiobook' 
                        ? 'Drag & drop or click to select • TXT, PDF, DOCX • Max 25MB • Will be converted to professional audio narration'
                        : 'Drag & drop or click to select • TXT, PDF, DOCX • Max 25MB'
                      }
                    </p>
                  </div>
                </div>
              </div>
              
              {uploadedFile && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-green-900">{uploadedFile.filename}</p>
                      <p className="text-sm text-green-600">
                        {uploadedFile.word_count} words • {(uploadedFile.file_size / 1024).toFixed(1)} KB
                        {formData.genre === 'audiobook' ? ' • Ready for audio conversion' : ''}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Or paste your content directly
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Paste your book content here..."
                data-testid="content-textarea"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-semibold transition-colors"
            data-testid="create-project-btn"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Creating Project...
              </div>
            ) : (
              'Create Project'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProjectCreator;