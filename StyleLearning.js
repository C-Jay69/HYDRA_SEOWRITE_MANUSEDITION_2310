import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { UserContext } from '../App';

function StyleLearning() {
  const { user } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState('learn');
  const [loading, setLoading] = useState(false);
  
  // Learning state
  const [learnData, setLearnData] = useState({
    text: '',
    author_name: ''
  });
  const [styleAnalysis, setStyleAnalysis] = useState(null);
  
  // Generation state
  const [generateData, setGenerateData] = useState({
    prompt: '',
    style_source: 'famous', // 'famous' or 'learned'
    famous_author: 'stephen_king',
    learned_style_id: '',
    target_length: 500,
    genre: 'fiction'
  });
  const [generatedContent, setGeneratedContent] = useState(null);
  
  // Lists
  const [famousAuthors, setFamousAuthors] = useState({});
  const [learnedStyles, setLearnedStyles] = useState([]);

  useEffect(() => {
    loadFamousAuthors();
    loadLearnedStyles();
  }, []);

  const loadFamousAuthors = async () => {
    try {
      const response = await axios.get('/api/style/famous-authors');
      setFamousAuthors(response.data.authors);
    } catch (error) {
      console.error('Failed to load famous authors:', error);
    }
  };

  const loadLearnedStyles = async () => {
    try {
      const response = await axios.get('/api/style/learned-styles');
      setLearnedStyles(response.data.styles);
    } catch (error) {
      console.error('Failed to load learned styles:', error);
    }
  };

  const onDrop = async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setLoading(true);
      
      // Read file content
      const text = await file.text();
      
      setLearnData(prev => ({
        ...prev,
        text: text,
        author_name: prev.author_name || file.name.replace(/\.[^/.]+$/, '')
      }));
      
      toast.success('Document loaded successfully!');
    } catch (error) {
      toast.error('Failed to read document');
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
    maxSize: 10 * 1024 * 1024,
    multiple: false
  });

  const analyzeStyle = async () => {
    if (!learnData.text || learnData.text.length < 500) {
      toast.error('Please provide at least 500 characters of text to analyze');
      return;
    }

    if (!learnData.author_name) {
      toast.error('Please provide an author name');
      return;
    }

    try {
      setLoading(true);
      setStyleAnalysis(null);

      const response = await axios.post('/api/style/analyze', {
        text: learnData.text,
        author_name: learnData.author_name
      });

      setStyleAnalysis(response.data);
      toast.success('Writing style analyzed successfully!');
      
      // Reload learned styles list
      await loadLearnedStyles();
    } catch (error) {
      const message = error.response?.data?.detail || 'Style analysis failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const generateWithStyle = async () => {
    if (!generateData.prompt) {
      toast.error('Please provide a writing prompt');
      return;
    }

    if (generateData.style_source === 'learned' && !generateData.learned_style_id) {
      toast.error('Please select a learned style');
      return;
    }

    try {
      setLoading(true);
      setGeneratedContent(null);

      const payload = {
        prompt: generateData.prompt,
        target_length: generateData.target_length,
        genre: generateData.genre
      };

      if (generateData.style_source === 'famous') {
        payload.famous_author = generateData.famous_author;
      } else {
        payload.style_id = generateData.learned_style_id;
      }

      const response = await axios.post('/api/style/generate', payload);

      setGeneratedContent(response.data);
      toast.success('Content generated successfully!');
    } catch (error) {
      const message = error.response?.data?.detail || 'Generation failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-brand-magenta to-brand-amber bg-clip-text text-transparent">Advanced Writing Style Learning</h1>
          <p className="text-gray-600">
            Upload writing samples to learn any author's style, or use famous author styles to generate content
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="learn">Learn Style</TabsTrigger>
            <TabsTrigger value="generate">Generate with Style</TabsTrigger>
          </TabsList>

          <TabsContent value="learn">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Upload Writing Sample</CardTitle>
                  <CardDescription>
                    Upload a text excerpt from any author (e.g., Stephen King, J.K. Rowling, Tom Clancy)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <div className="space-y-2">
                      <div className="text-3xl">📝</div>
                      {isDragActive ? (
                        <p className="text-blue-600 font-medium">Drop the document here...</p>
                      ) : (
                        <>
                          <p className="text-gray-700 font-medium">
                            Drag & drop a writing sample, or click to select
                          </p>
                          <p className="text-sm text-gray-500">
                            TXT, PDF, or DOCX (at least 500 characters recommended)
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="author_name">Author Name</Label>
                    <Input
                      id="author_name"
                      value={learnData.author_name}
                      onChange={(e) => setLearnData(prev => ({ ...prev, author_name: e.target.value }))}
                      placeholder="e.g., Stephen King, Tom Clancy, J.K. Rowling"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="text_sample">Or Paste Text Sample</Label>
                    <Textarea
                      id="text_sample"
                      value={learnData.text}
                      onChange={(e) => setLearnData(prev => ({ ...prev, text: e.target.value }))}
                      placeholder="Paste a writing excerpt here (minimum 500 characters)..."
                      className="min-h-[200px] font-mono text-sm"
                    />
                    <p className="text-sm text-gray-500">
                      {learnData.text.length} characters
                    </p>
                  </div>

                  <Button
                    onClick={analyzeStyle}
                    disabled={loading || !learnData.text || !learnData.author_name}
                    className="w-full bg-brand-magenta hover:bg-purple-700 text-white"
                    size="lg"
                  >
                    {loading ? 'Analyzing...' : 'Analyze Writing Style'}
                  </Button>
                </CardContent>
              </Card>

              {styleAnalysis && styleAnalysis.success && (
                <Card className="border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-green-800">
                      ✓ Style Analysis Complete: {styleAnalysis.author_name}
                    </CardTitle>
                    <CardDescription>
                      Style ID: {styleAnalysis.style_id}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Key Characteristics:</h3>
                      <div className="flex flex-wrap gap-2">
                        {styleAnalysis.characteristics.map((char, idx) => (
                          <Badge key={idx} variant="secondary">
                            {char}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Style Analysis:</h3>
                      <div className="bg-white p-4 rounded-lg border text-sm whitespace-pre-wrap">
                        {styleAnalysis.analysis}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Sample Words</p>
                        <p className="font-medium">{styleAnalysis.statistics.sample_word_count}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Sentences</p>
                        <p className="font-medium">{styleAnalysis.statistics.sample_sentence_count}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Avg Sentence Length</p>
                        <p className="font-medium">{styleAnalysis.statistics.avg_sentence_length} words</p>
                      </div>
                    </div>

                    <p className="text-sm text-green-700">
                      This style has been saved and can now be used for content generation!
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="generate">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Select Writing Style</CardTitle>
                  <CardDescription>
                    Choose a famous author style or use a style you've learned
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Style Source</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Button
                        variant={generateData.style_source === 'famous' ? 'default' : 'outline'}
                        onClick={() => setGenerateData(prev => ({ ...prev, style_source: 'famous' }))}
                        className="w-full"
                      >
                        Famous Authors
                      </Button>
                      <Button
                        variant={generateData.style_source === 'learned' ? 'default' : 'outline'}
                        onClick={() => setGenerateData(prev => ({ ...prev, style_source: 'learned' }))}
                        className="w-full"
                      >
                        Learned Styles
                      </Button>
                    </div>
                  </div>

                  {generateData.style_source === 'famous' && (
                    <div className="space-y-2">
                      <Label htmlFor="famous_author">Famous Author</Label>
                      <Select
                        value={generateData.famous_author}
                        onValueChange={(value) => setGenerateData(prev => ({ ...prev, famous_author: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(famousAuthors).map(([key, author]) => (
                            <SelectItem key={key} value={key}>
                              {author.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {famousAuthors[generateData.famous_author] && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium mb-1">Style Preview:</p>
                          <div className="flex flex-wrap gap-1">
                            {famousAuthors[generateData.famous_author].characteristics.map((char, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {char}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {generateData.style_source === 'learned' && (
                    <div className="space-y-2">
                      <Label htmlFor="learned_style">Learned Style</Label>
                      {learnedStyles.length > 0 ? (
                        <Select
                          value={generateData.learned_style_id}
                          onValueChange={(value) => setGenerateData(prev => ({ ...prev, learned_style_id: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a learned style" />
                          </SelectTrigger>
                          <SelectContent>
                            {learnedStyles.map((style) => (
                              <SelectItem key={style.style_id} value={style.style_id}>
                                {style.author_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg">
                          No learned styles yet. Go to the "Learn Style" tab to analyze a writing sample first.
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Generation Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="prompt">Writing Prompt</Label>
                    <Textarea
                      id="prompt"
                      value={generateData.prompt}
                      onChange={(e) => setGenerateData(prev => ({ ...prev, prompt: e.target.value }))}
                      placeholder="What would you like to write about? (e.g., 'A mysterious stranger arrives in a small town')"
                      className="min-h-[100px]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="target_length">Target Length (words)</Label>
                      <Input
                        id="target_length"
                        type="number"
                        value={generateData.target_length}
                        onChange={(e) => setGenerateData(prev => ({ ...prev, target_length: parseInt(e.target.value) }))}
                        min={100}
                        max={2000}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="genre">Genre</Label>
                      <Select
                        value={generateData.genre}
                        onValueChange={(value) => setGenerateData(prev => ({ ...prev, genre: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fiction">Fiction</SelectItem>
                          <SelectItem value="mystery">Mystery</SelectItem>
                          <SelectItem value="thriller">Thriller</SelectItem>
                          <SelectItem value="romance">Romance</SelectItem>
                          <SelectItem value="fantasy">Fantasy</SelectItem>
                          <SelectItem value="sci-fi">Science Fiction</SelectItem>
                          <SelectItem value="horror">Horror</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button
                    onClick={generateWithStyle}
                    disabled={loading || !generateData.prompt}
                    className="w-full bg-brand-blue hover:bg-blue-700 text-white"
                    size="lg"
                  >
                    {loading ? 'Generating...' : 'Generate with Style'}
                  </Button>
                </CardContent>
              </Card>

              {generatedContent && generatedContent.success && (
                <Card className="border-blue-200 bg-blue-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-blue-800">
                          ✓ Generated in {generatedContent.style_used.author_name}'s Style
                        </CardTitle>
                        <CardDescription>
                          {generatedContent.word_count} words
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(generatedContent.content)}
                      >
                        Copy
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-white p-6 rounded-lg border max-h-[500px] overflow-y-auto">
                      <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                        {generatedContent.content}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default StyleLearning;

