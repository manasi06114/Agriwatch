import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertCircle, 
  Calendar, 
  MapPin, 
  Droplets, 
  Thermometer, 
  Wind,
  Sun,
  Activity,
  TrendingUp,
  TrendingDown,
  Leaf,
  Bug,
  Target,
  Download,
  Share2,
  ChevronRight,
  Image as ImageIcon,
  ZoomIn,
  X
} from "lucide-react";
import { useState } from "react";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ImageAnalysis {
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
    serverResponse?: any;
  };
}

interface ImageAnalysisModalProps {
  image: ImageAnalysis | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImageAnalysisModal({ image, open, onOpenChange }: ImageAnalysisModalProps) {
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string; title: string } | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  if (!image) return null;

  const analysis = image.analysis || {
    healthScore: 85,
    ndvi: 0.72,
    chlorophyll: 65,
    moisture: 42,
    nitrogenLevel: 78,
    pestRisk: 25,
    diseaseRisk: 15,
    recommendations: [
      "Apply nitrogen-based fertilizer in the next 3-5 days",
      "Monitor for early signs of aphid infestation",
      "Increase irrigation frequency by 20%",
      "Consider foliar spray for micronutrient deficiency"
    ],
    detectedIssues: [
      { type: "Nitrogen Deficiency", severity: "medium", affectedArea: 15 },
      { type: "Water Stress", severity: "low", affectedArea: 8 },
      { type: "Pest Activity", severity: "low", affectedArea: 5 }
    ],
    environmentalData: {
      temperature: 28,
      humidity: 65,
      windSpeed: 12,
      solarRadiation: 850
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "text-destructive";
      case "medium": return "text-warning";
      case "low": return "text-success";
      default: return "text-muted-foreground";
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  // Get progress bar color based on health score
  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const handleImageClick = (src: string, alt: string, title: string) => {
    setZoomImage({ src, alt, title });
  };

  // Generate PDF Report
  const generatePDFReport = async () => {
    if (!image || !analysis) return;
    
    setIsGeneratingPDF(true);
    
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Helper function to add text with word wrap
      const addText = (text: string, x: number, y: number, maxWidth: number, fontSize: number = 12) => {
        pdf.setFontSize(fontSize);
        const lines = pdf.splitTextToSize(text, maxWidth);
        pdf.text(lines, x, y);
        return y + (lines.length * fontSize * 0.35);
      };

      // Helper function to add a section header
      const addSectionHeader = (title: string, y: number) => {
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        pdf.text(title, 20, y);
        pdf.setFont(undefined, 'normal');
        return y + 10;
      };

      // Helper function to add a subsection
      const addSubsection = (title: string, value: string, y: number) => {
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text(title + ':', 20, y);
        pdf.setFont(undefined, 'normal');
        pdf.text(value, 60, y);
        return y + 8;
      };

      // Title
      pdf.setFontSize(20);
      pdf.setFont(undefined, 'bold');
      pdf.text('Field Analysis Report', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Image Information
      yPosition = addSectionHeader('Image Information', yPosition);
      yPosition = addSubsection('Image Name', image.name, yPosition);
      yPosition = addSubsection('Date', image.date, yPosition);
      yPosition = addSubsection('Location', image.location || 'Not specified', yPosition);
      yPosition = addSubsection('Status', image.status, yPosition);
      
      if (image.notes) {
        yPosition = addSubsection('Notes', image.notes, yPosition);
      }

      // Tags
      if (image.tags.length > 0) {
        yPosition = addSubsection('Tags', image.tags.join(', '), yPosition);
      }

      yPosition += 10;

      // Health Score
      yPosition = addSectionHeader('Crop Health Analysis', yPosition);
      yPosition = addSubsection('Health Score', `${analysis.healthScore}%`, yPosition);
      
      // Health score bar
      const barWidth = 100;
      const barHeight = 8;
      const barX = 20;
      const barY = yPosition;
      
      // Background bar
      pdf.setFillColor(200, 200, 200);
      pdf.rect(barX, barY, barWidth, barHeight, 'F');
      
      // Health score bar
      const healthColor = analysis.healthScore >= 80 ? [0, 255, 0] : 
                         analysis.healthScore >= 60 ? [255, 255, 0] : [255, 0, 0];
      pdf.setFillColor(healthColor[0], healthColor[1], healthColor[2]);
      pdf.rect(barX, barY, (analysis.healthScore / 100) * barWidth, barHeight, 'F');
      
      yPosition += 15;

      // Indices
      yPosition = addSectionHeader('Spectral Indices', yPosition);
      yPosition = addSubsection('NDVI', analysis.ndvi.toFixed(3), yPosition);
      yPosition = addSubsection('Chlorophyll', `${analysis.chlorophyll}%`, yPosition);
      yPosition = addSubsection('Moisture', `${analysis.moisture}%`, yPosition);
      yPosition = addSubsection('Nitrogen Level', `${analysis.nitrogenLevel}%`, yPosition);

      // Additional server response values
      if (analysis.serverResponse) {
        yPosition = addSubsection('Pest Score', `${(analysis.serverResponse.pest_score * 100).toFixed(1)}%`, yPosition);
        yPosition = addSubsection('Low NDVI Pixels', `${(analysis.serverResponse.frac_pixels_below_0_2 * 100).toFixed(1)}%`, yPosition);
        yPosition = addSubsection('NDVI Std Dev', analysis.serverResponse.ndvi_std_leaf.toFixed(3), yPosition);
      }

      yPosition += 10;

      // Risk Assessment
      yPosition = addSectionHeader('Risk Assessment', yPosition);
      yPosition = addSubsection('Pest Risk', `${analysis.pestRisk}%`, yPosition);
      yPosition = addSubsection('Disease Risk', `${analysis.diseaseRisk}%`, yPosition);

      yPosition += 10;

      // Detected Issues
      if (analysis.detectedIssues.length > 0) {
        yPosition = addSectionHeader('Detected Issues', yPosition);
        analysis.detectedIssues.forEach((issue, index) => {
          yPosition = addSubsection(`${index + 1}. ${issue.type}`, `${issue.severity} severity - ${issue.affectedArea}% area affected`, yPosition);
        });
        yPosition += 5;
      }

      // Environmental Data
      if (analysis.environmentalData) {
        yPosition = addSectionHeader('Environmental Conditions', yPosition);
        yPosition = addSubsection('Temperature', `${analysis.environmentalData.temperature}°C`, yPosition);
        yPosition = addSubsection('Humidity', `${analysis.environmentalData.humidity}%`, yPosition);
        yPosition = addSubsection('Wind Speed', `${analysis.environmentalData.windSpeed} km/h`, yPosition);
        yPosition = addSubsection('Solar Radiation', `${analysis.environmentalData.solarRadiation} W/m²`, yPosition);
        yPosition += 10;
      }

      // Recommendations
      if (analysis.recommendations.length > 0) {
        yPosition = addSectionHeader('Recommendations', yPosition);
        analysis.recommendations.forEach((rec, index) => {
          yPosition = addText(`${index + 1}. ${rec}`, 20, yPosition, pageWidth - 40);
          yPosition += 5;
        });
        yPosition += 10;
      }

      // Add images if available
      if (analysis.ndviImageUrl || analysis.classImageUrl) {
        yPosition = addSectionHeader('Analysis Images', yPosition);
        
        // Add NDVI image
        if (analysis.ndviImageUrl) {
          try {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              const imgWidth = 80;
              const imgHeight = (img.height / img.width) * imgWidth;
              
              if (yPosition + imgHeight > pageHeight - 20) {
                pdf.addPage();
                yPosition = 20;
              }
              
              pdf.addImage(img, 'PNG', 20, yPosition, imgWidth, imgHeight);
              pdf.setFontSize(10);
              pdf.text('NDVI Analysis', 20, yPosition + imgHeight + 5);
              yPosition += imgHeight + 15;
            };
            img.src = analysis.ndviImageUrl;
          } catch (error) {
            console.error('Error loading NDVI image:', error);
          }
        }

        // Add Classification image
        if (analysis.classImageUrl) {
          try {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              const imgWidth = 80;
              const imgHeight = (img.height / img.width) * imgWidth;
              
              if (yPosition + imgHeight > pageHeight - 20) {
                pdf.addPage();
                yPosition = 20;
              }
              
              pdf.addImage(img, 'PNG', 20, yPosition, imgWidth, imgHeight);
              pdf.setFontSize(10);
              pdf.text('Classification Map', 20, yPosition + imgHeight + 5);
            };
            img.src = analysis.classImageUrl;
          } catch (error) {
            console.error('Error loading classification image:', error);
          }
        }
      }

      // Footer
      const footerY = pageHeight - 10;
      pdf.setFontSize(8);
      pdf.text(`Generated on ${new Date().toLocaleString()}`, pageWidth / 2, footerY, { align: 'center' });

      // Save the PDF
      const fileName = `field_analysis_${image.name.replace(/[^a-zA-Z0-9]/g, '_')}_${image.date}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF report. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Field Analysis Report</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-4">
            {/* Original Image */}
            <div className="space-y-4">
              <div 
                className="relative aspect-video rounded-lg overflow-hidden cursor-zoom-in hover:opacity-90 transition-opacity"
                onClick={() => handleImageClick(image.url, image.name, "Original Image")}
              >
                <img 
                  src={image.url} 
                  alt={image.name}
                  className="w-full h-full object-cover"
                />
                <Badge 
                  className="absolute top-2 left-2"
                  variant={image.status === "flagged" ? "destructive" : "default"}
                >
                  {image.status}
                </Badge>
                <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                  <ZoomIn className="h-8 w-8 text-white opacity-0 hover:opacity-100 transition-opacity duration-200" />
                </div>
              </div>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{image.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {image.date}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {image.location}
                  </div>
                  {image.notes && (
                    <p className="text-sm text-muted-foreground pt-2">{image.notes}</p>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={generatePDFReport}
                      disabled={isGeneratingPDF}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      {isGeneratingPDF ? 'Generating...' : 'Export PDF'}
                    </Button>
                    <Button size="sm" variant="outline">
                      <Share2 className="h-4 w-4 mr-1" />
                      Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* NDVI Image */}
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Leaf className="h-5 w-5 text-green-500" />
                    NDVI Analysis
                  </CardTitle>
                  <CardDescription>Normalized Difference Vegetation Index</CardDescription>
                </CardHeader>
                <CardContent>
                  {analysis.ndviImageUrl ? (
                    <div 
                      className="relative aspect-[3/4] rounded-lg overflow-hidden cursor-zoom-in hover:opacity-90 transition-opacity"
                      onClick={() => handleImageClick(analysis.ndviImageUrl!, "NDVI Analysis", "NDVI Analysis")}
                    >
                      <img 
                        src={analysis.ndviImageUrl} 
                        alt="NDVI Analysis"
                        className="w-full h-full object-contain bg-black"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                        <ZoomIn className="h-8 w-8 text-white opacity-0 hover:opacity-100 transition-opacity duration-200" />
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-[3/4] rounded-lg bg-muted flex items-center justify-center">
                      <div className="text-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">NDVI Image</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Classification Image */}
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    Classification Map
                  </CardTitle>
                  <CardDescription>Crop classification and health zones</CardDescription>
                </CardHeader>
                <CardContent>
                  {analysis.classImageUrl ? (
                    <div 
                      className="relative aspect-[3/4] rounded-lg overflow-hidden cursor-zoom-in hover:opacity-90 transition-opacity"
                      onClick={() => handleImageClick(analysis.classImageUrl!, "Classification Analysis", "Classification Map")}
                    >
                      <img 
                        src={analysis.classImageUrl} 
                        alt="Classification Analysis"
                        className="w-full h-full object-contain bg-black"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                        <ZoomIn className="h-8 w-8 text-white opacity-0 hover:opacity-100 transition-opacity duration-200" />
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-[3/4] rounded-lg bg-muted flex items-center justify-center">
                      <div className="text-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Classification Image</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Analysis Results */}
            <div className="space-y-4">
              {/* Health Score */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    Crop Health Score
                    <span className={`text-3xl font-bold ${getHealthColor(analysis.healthScore)}`}>
                      {analysis.healthScore}%
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(analysis.healthScore)}`}
                      style={{ width: `${analysis.healthScore}%` }}
                    ></div>
                  </div>
                </CardContent>
              </Card>

              {/* Tabs for Different Analysis */}
              <Tabs defaultValue="indices" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="indices">Indices</TabsTrigger>
                  <TabsTrigger value="issues">Issues</TabsTrigger>
                  <TabsTrigger value="environment">Environment</TabsTrigger>
                </TabsList>
                
                <TabsContent value="indices" className="space-y-3">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                      <div className="flex items-center gap-2">
                        <Leaf className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">NDVI</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{analysis.ndvi.toFixed(3)}</span>
                        <TrendingUp className="h-4 w-4 text-success" />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">Chlorophyll</span>
                      </div>
                      <span className="text-sm font-bold">{analysis.chlorophyll}%</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">Moisture</span>
                      </div>
                      <span className="text-sm font-bold">{analysis.moisture}%</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">Nitrogen</span>
                      </div>
                      <span className="text-sm font-bold">{analysis.nitrogenLevel}%</span>
                    </div>

                    {/* Additional server response values */}
                    {analysis.serverResponse && (
                      <>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                          <div className="flex items-center gap-2">
                            <Bug className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Pest Score</span>
                          </div>
                          <span className="text-sm font-bold">{(analysis.serverResponse.pest_score * 100).toFixed(1)}%</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Low NDVI Pixels</span>
                          </div>
                          <span className="text-sm font-bold">{(analysis.serverResponse.frac_pixels_below_0_2 * 100).toFixed(1)}%</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 rounded-lg bg-card">
                          <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">NDVI Std Dev</span>
                          </div>
                          <span className="text-sm font-bold">{analysis.serverResponse.ndvi_std_leaf.toFixed(3)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="issues" className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Card className="border-warning/50">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Bug className="h-4 w-4" />
                          Pest Risk
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-warning">{analysis.pestRisk}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-destructive/50">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          Disease Risk
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-destructive">{analysis.diseaseRisk}%</div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Detected Issues</h4>
                    {analysis.detectedIssues.map((issue, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className={getSeverityColor(issue.severity)}>
                            {issue.severity}
                          </Badge>
                          <span className="text-sm font-medium">{issue.type}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{issue.affectedArea}% area</span>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="environment" className="space-y-3">
                  {analysis.environmentalData && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
                        <Thermometer className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Temperature</p>
                          <p className="text-lg font-semibold">{analysis.environmentalData.temperature}°C</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
                        <Droplets className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Humidity</p>
                          <p className="text-lg font-semibold">{analysis.environmentalData.humidity}%</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
                        <Wind className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Wind Speed</p>
                          <p className="text-lg font-semibold">{analysis.environmentalData.windSpeed} km/h</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
                        <Sun className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Solar Radiation</p>
                          <p className="text-lg font-semibold">{analysis.environmentalData.solarRadiation} W/m²</p>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              {/* Recommendations */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Recommendations</CardTitle>
                  <CardDescription>Based on spectral analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {analysis.recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <ChevronRight className="h-4 w-4 text-primary mt-0.5" />
                        <span className="text-sm">{rec}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Zoom Modal */}
      <Dialog open={!!zoomImage} onOpenChange={() => setZoomImage(null)}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0">
          <div className="relative w-full h-full">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white"
              onClick={() => setZoomImage(null)}
            >
              <X className="h-4 w-4" />
            </Button>
            {zoomImage && (
              <div className="w-full h-[95vh] flex items-center justify-center bg-black">
                <img
                  src={zoomImage.src}
                  alt={zoomImage.alt}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
            {zoomImage && (
              <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded">
                <p className="text-sm font-medium">{zoomImage.title}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}