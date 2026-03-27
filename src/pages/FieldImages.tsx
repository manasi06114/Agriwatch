import { useState, useRef, useEffect } from "react";
import { Upload, Image, X, Camera, Folder, Calendar, MapPin, AlertCircle, Eye, BarChart, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ImageAnalysisModal } from "@/components/ImageAnalysisModal";
import Navbar from "@/components/Navbar";
import { useI18n } from "@/i18n/I18nProvider";

// Backend URL
const BACKEND_URL = "http://127.0.0.1:5000";

// Interface for server response
interface AnalysisResponse {
  class_image: string;
  class_url?: string;
  crop_message: string;
  frac_pixels_below_0_2: number;
  health_score: number;
  image: string;
  mean_ndvi_leaf: number;
  ndvi_image: string;
  ndvi_std_leaf: number;
  ndvi_url?: string;
  pest_score: number;
  saved_to: string;
  soil_message: string;
  vis_image: string;
  vis_overlay: string;
  vis_overlay_url?: string;
}

interface FieldImage {
  id: string;
  url: string;
  name: string;
  date: string;
  location: string;
  notes: string;
  status: "pending" | "analyzing" | "analyzed" | "flagged";
  tags: string[];
  analysis?: {
    healthScore: number;
    ndvi: number;
    chlorophyll: number;
    moisture: number;
    nitrogenLevel: number;
    pestRisk: number;
    diseaseRisk: number;
    recommendations: string[];
    detectedIssues: {
      type: string;
      severity: "low" | "medium" | "high";
      affectedArea: number;
    }[];
    environmentalData?: {
      temperature: number;
      humidity: number;
      windSpeed: number;
      solarRadiation: number;
    };
    // New fields for server response
    ndviImageUrl?: string;
    classImageUrl?: string;
    serverResponse?: AnalysisResponse;
  };
}

const FieldImages = () => {
  const { language } = useI18n();

  const uiText = {
    en: {
      title: "Field Images",
      subtitle: "Upload and manage field images for AI-powered crop analysis",
      persistedState: "stored • State persists across navigation",
      uploadDrop: "Drop your field images here",
      uploadBrowse: "or click to browse from your device",
      browseFiles: "Browse Files",
      takePhoto: "Take Photo",
      supportedFormats: "Supported formats: JPG, PNG, HEIC, TIFF • Max size: 10MB",
      analyzing: "Analyzing",
      viewAnalysis: "View Analysis",
      reports: "Reports",
      analyzingEllipsis: "Analyzing...",
      preview: "Preview",
      analyze: "Analyze",
      noImages: "No images uploaded yet",
      noImagesHint: "Start by uploading field images for AI-powered analysis",
      cameraComingSoon: "Camera integration coming soon!",
      imageDeleted: "Image deleted",
      allImagesCleared: "All images cleared",
      clearConfirm: "Are you sure you want to delete all images? This action cannot be undone.",
      unsupportedFormat: "is not a supported image format",
      uploadSuccess: "uploaded successfully",
      hyperspectralUploadPrefix: "Hyperspectral image",
      analysisFailed: "Failed to analyze image. Please try again.",
      analysisComplete: "Analysis complete for",
      cannotAnalyze: "Cannot analyze this image type",
    },
    hi: {
      title: "Field Images-Hi",
      subtitle: "AI analysis ke liye field images upload aur manage karein",
      persistedState: "store ki gayi • navigation ke baad bhi bani rahegi",
      uploadDrop: "Yahan field images drop karein",
      uploadBrowse: "ya device se browse karne ke liye click karein",
      browseFiles: "Files Browse Karein",
      takePhoto: "Photo Lein",
      supportedFormats: "Supported formats: JPG, PNG, HEIC, TIFF • Max size: 10MB",
      analyzing: "Analyzing-Hi",
      viewAnalysis: "Analysis Dekhein",
      reports: "Reports-Hi",
      analyzingEllipsis: "Analyzing-Hi...",
      preview: "Preview-Hi",
      analyze: "Analyze-Hi",
      noImages: "Abhi tak koi image upload nahi hui",
      noImagesHint: "AI analysis ke liye field images upload karein",
      cameraComingSoon: "Camera integration jaldi aa rahi hai!",
      imageDeleted: "Image delete kar di gayi",
      allImagesCleared: "Sabhi images clear ho gayi",
      clearConfirm: "Kya aap pakka sabhi images delete karna chahte hain?",
      unsupportedFormat: "supported image format nahi hai",
      uploadSuccess: "safalta se upload hui",
      hyperspectralUploadPrefix: "Hyperspectral image",
      analysisFailed: "Image analyze nahi ho saki. Kripya dobara koshish karein.",
      analysisComplete: "Analysis complete for",
      cannotAnalyze: "Is image type ka analysis sambhav nahi hai",
    },
    mr: {
      title: "Field Images-Mr",
      subtitle: "AI analysis sathi field images upload ani manage kara",
      persistedState: "sangrahit • navigation nantar hi tikun rahil",
      uploadDrop: "Tumchya field images ithe drop kara",
      uploadBrowse: "kiwa device madhun browse karanyasathi click kara",
      browseFiles: "Files Browse Kara",
      takePhoto: "Photo Gya",
      supportedFormats: "Supported formats: JPG, PNG, HEIC, TIFF • Max size: 10MB",
      analyzing: "Analyzing-Mr",
      viewAnalysis: "Analysis Paha",
      reports: "Reports-Mr",
      analyzingEllipsis: "Analyzing-Mr...",
      preview: "Preview-Mr",
      analyze: "Analyze-Mr",
      noImages: "Adhyap konatihi image upload zali nahi",
      noImagesHint: "AI analysis sathi field images upload karun suruvat kara",
      cameraComingSoon: "Camera integration lavkarach yet aahe!",
      imageDeleted: "Image delete zali",
      allImagesCleared: "Sarva images clear zalyat",
      clearConfirm: "Tumhala nakkich sarva images delete karaychya aahet ka?",
      unsupportedFormat: "supported image format nahi",
      uploadSuccess: "yashasviritya upload zali",
      hyperspectralUploadPrefix: "Hyperspectral image",
      analysisFailed: "Image analyze zali nahi. Krupaya punha prayatna kara.",
      analysisComplete: "Analysis complete for",
      cannotAnalyze: "Ya image type cha analysis karta yet nahi",
    },
    ta: {
      title: "Field Images-Ta",
      subtitle: "Upload and manage field images-Ta",
      persistedState: "stored-Ta • persists across navigation-Ta",
      uploadDrop: "Drop your field images-Ta",
      uploadBrowse: "click to browse-Ta",
      browseFiles: "Browse Files-Ta",
      takePhoto: "Take Photo-Ta",
      supportedFormats: "Supported formats-Ta",
      analyzing: "Analyzing-Ta",
      viewAnalysis: "View Analysis-Ta",
      reports: "Reports-Ta",
      analyzingEllipsis: "Analyzing-Ta...",
      preview: "Preview-Ta",
      analyze: "Analyze-Ta",
      noImages: "No images uploaded yet-Ta",
      noImagesHint: "Start uploading images-Ta",
      cameraComingSoon: "Camera integration coming soon-Ta!",
      imageDeleted: "Image deleted-Ta",
      allImagesCleared: "All images cleared-Ta",
      clearConfirm: "Delete all images?-Ta",
      unsupportedFormat: "not a supported image format-Ta",
      uploadSuccess: "uploaded successfully-Ta",
      hyperspectralUploadPrefix: "Hyperspectral image-Ta",
      analysisFailed: "Analysis failed-Ta",
      analysisComplete: "Analysis complete for-Ta",
      cannotAnalyze: "Cannot analyze image type-Ta",
    },
    te: {
      title: "Field Images-Te",
      subtitle: "Upload and manage field images-Te",
      persistedState: "stored-Te • persists across navigation-Te",
      uploadDrop: "Drop your field images-Te",
      uploadBrowse: "click to browse-Te",
      browseFiles: "Browse Files-Te",
      takePhoto: "Take Photo-Te",
      supportedFormats: "Supported formats-Te",
      analyzing: "Analyzing-Te",
      viewAnalysis: "View Analysis-Te",
      reports: "Reports-Te",
      analyzingEllipsis: "Analyzing-Te...",
      preview: "Preview-Te",
      analyze: "Analyze-Te",
      noImages: "No images uploaded yet-Te",
      noImagesHint: "Start uploading images-Te",
      cameraComingSoon: "Camera integration coming soon-Te!",
      imageDeleted: "Image deleted-Te",
      allImagesCleared: "All images cleared-Te",
      clearConfirm: "Delete all images?-Te",
      unsupportedFormat: "not a supported image format-Te",
      uploadSuccess: "uploaded successfully-Te",
      hyperspectralUploadPrefix: "Hyperspectral image-Te",
      analysisFailed: "Analysis failed-Te",
      analysisComplete: "Analysis complete for-Te",
      cannotAnalyze: "Cannot analyze image type-Te",
    },
    gu: {
      title: "Field Images-Gu",
      subtitle: "Upload and manage field images-Gu",
      persistedState: "stored-Gu • persists across navigation-Gu",
      uploadDrop: "Drop your field images-Gu",
      uploadBrowse: "click to browse-Gu",
      browseFiles: "Browse Files-Gu",
      takePhoto: "Take Photo-Gu",
      supportedFormats: "Supported formats-Gu",
      analyzing: "Analyzing-Gu",
      viewAnalysis: "View Analysis-Gu",
      reports: "Reports-Gu",
      analyzingEllipsis: "Analyzing-Gu...",
      preview: "Preview-Gu",
      analyze: "Analyze-Gu",
      noImages: "No images uploaded yet-Gu",
      noImagesHint: "Start uploading images-Gu",
      cameraComingSoon: "Camera integration coming soon-Gu!",
      imageDeleted: "Image deleted-Gu",
      allImagesCleared: "All images cleared-Gu",
      clearConfirm: "Delete all images?-Gu",
      unsupportedFormat: "not a supported image format-Gu",
      uploadSuccess: "uploaded successfully-Gu",
      hyperspectralUploadPrefix: "Hyperspectral image-Gu",
      analysisFailed: "Analysis failed-Gu",
      analysisComplete: "Analysis complete for-Gu",
      cannotAnalyze: "Cannot analyze image type-Gu",
    },
  }[language] ?? {
    title: "Field Images",
    subtitle: "Upload and manage field images for AI-powered crop analysis",
    persistedState: "stored • State persists across navigation",
    uploadDrop: "Drop your field images here",
    uploadBrowse: "or click to browse from your device",
    browseFiles: "Browse Files",
    takePhoto: "Take Photo",
    supportedFormats: "Supported formats: JPG, PNG, HEIC, TIFF • Max size: 10MB",
    analyzing: "Analyzing",
    viewAnalysis: "View Analysis",
    reports: "Reports",
    analyzingEllipsis: "Analyzing...",
    preview: "Preview",
    analyze: "Analyze",
    noImages: "No images uploaded yet",
    noImagesHint: "Start by uploading field images for AI-powered analysis",
    cameraComingSoon: "Camera integration coming soon!",
    imageDeleted: "Image deleted",
    allImagesCleared: "All images cleared",
    clearConfirm: "Are you sure you want to delete all images? This action cannot be undone.",
    unsupportedFormat: "is not a supported image format",
    uploadSuccess: "uploaded successfully",
    hyperspectralUploadPrefix: "Hyperspectral image",
    analysisFailed: "Failed to analyze image. Please try again.",
    analysisComplete: "Analysis complete for",
    cannotAnalyze: "Cannot analyze this image type",
  };
  // Initialize with localStorage or empty array
  const [images, setImages] = useState<FieldImage[]>(() => {
    try {
      const saved = localStorage.getItem('fieldImages-images');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validate that the parsed data is an array
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (error) {
      console.error('Error loading images from localStorage:', error);
    }
    return [];
  });
  
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState<FieldImage | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Save images to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('fieldImages-images', JSON.stringify(images));
    } catch (error) {
      console.error('Error saving images to localStorage:', error);
    }
  }, [images]);

  // Generate random environmental data (same as dashboard)
  const generateRandomEnvironmentalData = () => {
    return {
      temperature: Math.floor(Math.random() * 36) + 10, // 10-45
      humidity: Math.floor(Math.random() * 61) + 30, // 30-90
      windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25
      solarRadiation: Math.floor(Math.random() * 2001) // 0-2000
    };
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach(file => {
      // Check if it's a .tiff/.tif file
      if (file.name.toLowerCase().endsWith('.tiff') || file.name.toLowerCase().endsWith('.tif')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newImage: FieldImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9), // More unique ID
            url: e.target?.result as string,
            name: file.name,
            date: new Date().toISOString().split('T')[0],
            location: "",
            notes: "",
            status: "pending",
            tags: ["hyperspectral", "tiff"]
          };
          setImages(prev => [newImage, ...prev]);
          toast.success(`${uiText.hyperspectralUploadPrefix} "${file.name}" ${uiText.uploadSuccess}`);
        };
        reader.readAsDataURL(file);
      } else if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newImage: FieldImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9), // More unique ID
            url: e.target?.result as string,
            name: file.name,
            date: new Date().toISOString().split('T')[0],
            location: "",
            notes: "",
            status: "pending",
            tags: []
          };
          setImages(prev => [newImage, ...prev]);
          toast.success(`Image "${file.name}" ${uiText.uploadSuccess}`);
        };
        reader.readAsDataURL(file);
      } else {
        toast.error(`File "${file.name}" ${uiText.unsupportedFormat}`);
      }
    });
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    toast.success(uiText.imageDeleted);
  };

  // Call analyze-image endpoint for .tiff files
  const analyzeImage = async (image: FieldImage) => {
    if (!image.url.startsWith('data:')) {
      toast.error(uiText.cannotAnalyze);
      return;
    }

    // Convert data URL to File
    const response = await fetch(image.url);
    const blob = await response.blob();
    const file = new File([blob], image.name, { type: 'image/tiff' });

    // Update status to analyzing
    setImages(prev => prev.map(img => 
      img.id === image.id ? { ...img, status: "analyzing" as const } : img
    ));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const serverResponse = await fetch(`${BACKEND_URL}/analyze-image`, {
        method: 'POST',
        body: formData,
      });

      if (!serverResponse.ok) {
        throw new Error(`HTTP error! status: ${serverResponse.status}`);
      }

      const analysisData: AnalysisResponse = await serverResponse.json();
      
      // Generate random environmental data
      const environmentalData = generateRandomEnvironmentalData();

      const updatedImage: FieldImage = {
        ...image,
        status: "analyzed" as const,
        analysis: {
          healthScore: Math.round(analysisData.health_score * 100),
          ndvi: analysisData.mean_ndvi_leaf,
          chlorophyll: Math.round(analysisData.health_score * 100),
          moisture: Math.round((1 - analysisData.pest_score) * 100),
          nitrogenLevel: Math.round(analysisData.health_score * 100),
          pestRisk: Math.round(analysisData.pest_score * 100),
          diseaseRisk: Math.round(analysisData.pest_score * 50),
          recommendations: [
            analysisData.crop_message,
            analysisData.soil_message
          ],
          detectedIssues: [
            { 
              type: analysisData.health_score < 0.5 ? "Health Issues Detected" : "Minor Issues", 
              severity: analysisData.health_score < 0.5 ? "high" : "medium" as "high" | "medium", 
              affectedArea: Math.round(analysisData.frac_pixels_below_0_2 * 100)
            }
          ],
          environmentalData,
          ndviImageUrl: analysisData.ndvi_url || `${BACKEND_URL}${analysisData.ndvi_image}`,
          classImageUrl: analysisData.class_url || `${BACKEND_URL}${analysisData.class_image}`,
          serverResponse: analysisData
        }
      };
      
      setImages(prev => prev.map(img => img.id === image.id ? updatedImage : img));
      toast.success(`${uiText.analysisComplete} ${image.name}`);
      
      // Open modal to show results
      setSelectedImage(updatedImage);
      setModalOpen(true);
    } catch (error) {
      console.error('Error analyzing image:', error);
      toast.error(uiText.analysisFailed);
      
      // Reset status on error
      setImages(prev => prev.map(img => 
        img.id === image.id ? { ...img, status: "pending" as const } : img
      ));
    }
  };

  const viewDetails = (image: FieldImage) => {
    setSelectedImage(image);
    setModalOpen(true);
  };

  // Function to clear all images (useful for testing)
  const clearAllImages = () => {
    if (window.confirm(uiText.clearConfirm)) {
      setImages([]);
      toast.success(uiText.allImagesCleared);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-field">
      <Navbar />
      
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">{uiText.title}</h1>
            <p className="text-muted-foreground">{uiText.subtitle}</p>
            {images.length > 0 && (
              <p className="text-sm text-muted-foreground mt-1">
                {images.length} image{images.length !== 1 ? 's' : ''} {uiText.persistedState}
              </p>
            )}
          </div>

          {/* Upload Section */}
          <Card className="mb-8 border-2 border-dashed border-muted hover:border-primary/50 transition-colors">
            <CardContent className="p-8">
              <form
                onDragEnter={handleDrag}
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept="image/*,.tiff,.tif"
                  onChange={handleChange}
                  className="hidden"
                />
                
                <div
                  className={`relative flex flex-col items-center justify-center space-y-4 rounded-lg p-12 transition-all ${
                    dragActive ? "bg-primary/5 border-2 border-primary" : "bg-background"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="rounded-full bg-primary/10 p-4">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  
                  <div className="text-center space-y-2">
                    <p className="text-lg font-medium text-foreground">
                      {uiText.uploadDrop}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {uiText.uploadBrowse}
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <Button onClick={onButtonClick} variant="default">
                      <Folder className="mr-2 h-4 w-4" />
                      {uiText.browseFiles}
                    </Button>
                    <Button variant="outline" onClick={() => toast.info(uiText.cameraComingSoon)}>
                      <Camera className="mr-2 h-4 w-4" />
                      {uiText.takePhoto}
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {uiText.supportedFormats}
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Image Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((image) => (
              <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative aspect-video bg-muted">
                  {/* NDVI Image as thumbnail background (rotated 90 degrees left) */}
                  {image.analysis?.ndviImageUrl && image.status === "analyzed" ? (
                    <div className="absolute inset-0 overflow-hidden">
                      <img
                        src={image.analysis.ndviImageUrl}
                        alt="NDVI Thumbnail"
                        className="w-full h-full object-cover transform -rotate-90 scale-150"
                        style={{
                          transform: 'rotate(-90deg) scale(1.5)',
                          transformOrigin: 'center'
                        }}
                      />
                    </div>
                  ) : (
                    <img
                      src={image.url}
                      alt={image.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  
                  {/* Overlay for better text visibility */}
                  <div className="absolute inset-0 bg-black/20"></div>
                  
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2 z-10"
                    onClick={() => deleteImage(image.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Badge
                    className="absolute top-2 left-2 z-10"
                    variant={
                      image.status === "analyzed" ? "default" :
                      image.status === "analyzing" ? "secondary" :
                      image.status === "flagged" ? "destructive" : "secondary"
                    }
                  >
                    {image.status === "analyzing" ? (
                      <div className="flex items-center gap-1">
                        <RefreshCw className="h-3 w-3 animate-spin" />
                        {uiText.analyzing}
                      </div>
                    ) : image.status}
                  </Badge>
                </div>
                
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-foreground truncate">{image.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {image.date}
                      </span>
                      {image.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {image.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {image.notes && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {image.notes}
                    </p>
                  )}

                  {image.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {image.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    {image.status === "analyzed" ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => viewDetails(image)}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          {uiText.viewAnalysis}
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          className="flex-1"
                          onClick={() => viewDetails(image)}
                        >
                          <BarChart className="mr-1 h-3 w-3" />
                          {uiText.reports}
                        </Button>
                      </>
                    ) : image.status === "analyzing" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        disabled
                      >
                        <RefreshCw className="mr-1 h-3 w-3 animate-spin" />
                        {uiText.analyzingEllipsis}
                      </Button>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => setSelectedImage(image)}
                        >
                          <Image className="mr-1 h-3 w-3" />
                          {uiText.preview}
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          className="flex-1"
                          onClick={() => analyzeImage(image)}
                        >
                          <AlertCircle className="mr-1 h-3 w-3" />
                          {uiText.analyze}
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {images.length === 0 && (
            <Card className="p-12">
              <div className="text-center space-y-4">
                <div className="rounded-full bg-muted w-20 h-20 mx-auto flex items-center justify-center">
                  <Image className="h-10 w-10 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{uiText.noImages}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {uiText.noImagesHint}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Analysis Modal */}
          <ImageAnalysisModal 
            image={selectedImage} 
            open={modalOpen} 
            onOpenChange={setModalOpen}
          />
        </div>
      </main>
    </div>
  );
};

export default FieldImages;