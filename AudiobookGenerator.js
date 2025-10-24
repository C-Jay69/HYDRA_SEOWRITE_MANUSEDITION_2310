import React, { useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UserContext } from '../App';

function AudiobookGenerator() {
  const { user } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState('document');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [audiobookResult, setAudiobookResult] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    text: '',
    language: 'en',
    voice_id: 'narrator_male',
    speed: 1.0
  });

  const languages = {
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    zh: 'Chinese (Mandarin)',
    hi: 'Hindi',
    ja: 'Japanese'
  };

  const voices = {
    en: {
      narrator_male: 'Professional Male Narrator',
      narrator_female: 'Professional Female Narrator',
      casual_male: 'Casual Male Voice',
      casual_female: 'Casual Female Voice',
      dramatic_male: 'Dramatic Male Voice',
      dramatic_female: 'Dramatic Female Voice'
    },
    fr: {
      narrator_male: 'Narrateur Masculin',
      narrator_female: 'Narratrice Féminine'
    },
    es: {
      narrator_male: 'Narrador Masculino',
      narrator_female: 'Narradora Femenina'
    },
    zh: {
      narrator_male: '男性旁白',
      narrator_female: '女性旁白'
    },
    hi: {
      narrator_male: 'पुरुष कथावाचक',
      narrator_female: 'महिला कथावाचक'
    },
    ja: {
      narrator_male: '男性ナレーター',
      narrator_female: '女性ナレーター'
    }
  };

  const onDrop = async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setLoading(true);
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await axios.post('/api/files/upload', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setUploadedFile(response.data);
      setFormData(prev => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        text: response.data.extracted_text
      }));
      
      toast.success('Document uploaded and processed successfully!');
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

  const handleSpeedChange = (value) => {
    setFormData(prev => ({
      ...prev,
      speed: value[0]
    }));
  };

  const generateAudiobook = async () => {
    if (!formData.text || formData.text.trim().length < 100) {
      toast.error('Please provide text content (at least 100 characters)');
      return;
    }

    if (!formData.title) {
      toast.error('Please provide a title for your audiobook');
      return;
    }

    try {
      setLoading(true);
      setProgress(0);
      setProgressMessage('Starting audiobook generation...');
      setAudiobookResult(null);

      const response = await axios.post('/api/audiobook/generate', {
        text: formData.text,
        title: formData.title,
        author: formData.author || 'Unknown',
        language: formData.language,
        voice_id: formData.voice_id,
        speed: formData.speed
      });

      const { project_id } = response.data;

      // Poll for progress
      const pollInterval = setInterval(async () => {
        try {
          const progressResponse = await axios.get(`/api/audiobook/progress/${project_id}`);
          const { progress: currentProgress, message, status, result } = progressResponse.data;

          setProgress(currentProgress);
          setProgressMessage(message);

          if (status === 'completed') {
            clearInterval(pollInterval);
            setAudiobookResult(result);
            setLoading(false);
            toast.success('Audiobook generated successfully!');
          } else if (status === 'failed') {
            clearInterval(pollInterval);
            setLoading(false);
            toast.error(message || 'Audiobook generation failed');
          }
        } catch (error) {
          console.error('Progress polling error:', error);
        }
      }, 2000);

      // Timeout after 10 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        if (loading) {
          setLoading(false);
          toast.error('Audiobook generation timed out');
        }
      }, 600000);

    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.detail || 'Audiobook generation failed';
      toast.error(message);
    }
  };

  const downloadAudiobook = () => {
    if (audiobookResult && audiobookResult.download_url) {
      window.open(audiobookResult.download_url, '_blank');
    }
  };

  const availableVoices = voices[formData.language] || voices.en;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">Audiobook Generator</h1>
          <p className="text-gray-600">
            Convert your text or documents into professional audiobooks with AI-powered text-to-speech
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="document">Upload Document</TabsTrigger>
            <TabsTrigger value="text">Paste Text</TabsTrigger>
          </TabsList>

          <TabsContent value="document">
            <Card>
              <CardHeader>
                <CardTitle>Upload Document</CardTitle>
                <CardDescription>
                  Upload a TXT, PDF, or DOCX file to convert to audiobook
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="space-y-2">
                    <div className="text-4xl">📄</div>
                    {isDragActive ? (
                      <p className="text-blue-600 font-medium">Drop your document here...</p>
                    ) : (
                      <>
                        <p className="text-gray-700 font-medium">
                          Drag & drop a document here, or click to select
                        </p>
                        <p className="text-sm text-gray-500">
                          Supported: TXT, PDF, DOCX (max 25MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {uploadedFile && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-800 font-medium">✓ Document uploaded successfully</p>
                    <p className="text-sm text-green-600 mt-1">
                      {uploadedFile.filename} ({Math.round(uploadedFile.file_size / 1024)} KB)
                    </p>
                    <p className="text-sm text-green-600">
                      {uploadedFile.word_count} words extracted
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="text">
            <Card>
              <CardHeader>
                <CardTitle>Paste Text</CardTitle>
                <CardDescription>
                  Paste or type the text you want to convert to audiobook
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  name="text"
                  value={formData.text}
                  onChange={handleInputChange}
                  placeholder="Paste your text here... (minimum 100 characters)"
                  className="min-h-[300px] font-mono text-sm"
                />
                <p className="text-sm text-gray-500 mt-2">
                  {formData.text.length} characters, ~{formData.text.split(/\s+/).length} words
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Audiobook Settings</CardTitle>
            <CardDescription>
              Configure voice, language, and other audiobook settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Audiobook Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter audiobook title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="author">Author</Label>
                <Input
                  id="author"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="Enter author name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={formData.language} onValueChange={(value) => setFormData(prev => ({ ...prev, language: value, voice_id: 'narrator_male' }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(languages).map(([code, name]) => (
                      <SelectItem key={code} value={code}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="voice_id">Voice</Label>
                <Select value={formData.voice_id} onValueChange={(value) => setFormData(prev => ({ ...prev, voice_id: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(availableVoices).map(([id, name]) => (
                      <SelectItem key={id} value={id}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="speed">Speech Speed: {formData.speed.toFixed(1)}x</Label>
              <Slider
                id="speed"
                min={0.5}
                max={2.0}
                step={0.1}
                value={[formData.speed]}
                onValueChange={handleSpeedChange}
                className="w-full"
              />
              <p className="text-sm text-gray-500">
                Adjust the narration speed (0.5x = slow, 1.0x = normal, 2.0x = fast)
              </p>
            </div>
          </CardContent>
        </Card>

        {loading && (
          <Card className="mt-6">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Generating Audiobook...</span>
                  <span className="text-sm text-gray-600">{progress}%</span>
                </div>
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-gray-600">{progressMessage}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {audiobookResult && (
          <Card className="mt-6 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-800">✓ Audiobook Generated Successfully!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Duration</p>
                  <p className="font-medium">{Math.round(audiobookResult.metadata.duration_seconds / 60)} minutes</p>
                </div>
                <div>
                  <p className="text-gray-600">File Size</p>
                  <p className="font-medium">{Math.round(audiobookResult.metadata.file_size_bytes / 1024 / 1024)} MB</p>
                </div>
                <div>
                  <p className="text-gray-600">Voice</p>
                  <p className="font-medium">{audiobookResult.metadata.voice}</p>
                </div>
                <div>
                  <p className="text-gray-600">Language</p>
                  <p className="font-medium">{languages[audiobookResult.metadata.language]}</p>
                </div>
              </div>

              <Button onClick={downloadAudiobook} className="w-full" size="lg">
                Download Audiobook (MP3)
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            onClick={generateAudiobook}
            disabled={loading || !formData.text || !formData.title}
            size="lg"
            className="bg-brand-blue hover:bg-blue-700 text-white px-8"
          >
            {loading ? 'Generating...' : 'Generate Audiobook'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AudiobookGenerator;

