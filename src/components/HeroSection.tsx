import { Button } from "@/components/ui/button";
import { ArrowRight, Activity, Shield, TrendingUp, X, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import heroFieldImage from "@/assets/hero-field.jpg";
import { useI18n } from "@/i18n/I18nProvider";

const HeroSection = () => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const { t } = useI18n();

  const features = [
    {
      icon: Activity,
      title: t('hero.features.rtMonitoring.title'),
      description: t('hero.features.rtMonitoring.description')
    },
    {
      icon: Shield,
      title: t('hero.features.pestDetection.title'),
      description: t('hero.features.pestDetection.description')
    },
    {
      icon: TrendingUp,
      title: t('hero.features.yieldPrediction.title'),
      description: t('hero.features.yieldPrediction.description')
    }
  ];

  const handleWatchDemo = () => {
    setIsVideoOpen(true);
  };

  const closeVideo = () => {
    setIsVideoOpen(false);
  };

  return (
    <>
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroFieldImage}
            alt="Agricultural field monitoring"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/70 to-background" />
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-6 backdrop-blur-sm">
              <span className="animate-pulse w-2 h-2 bg-success rounded-full" />
              <span className="text-sm font-medium text-primary">{t('hero.badge')}</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              {t('hero.headlineLine1')}
              <br />
              <span className="text-foreground">{t('hero.headlineLine2')}</span>
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {t('hero.description')}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link to="/dashboard">
                <Button variant="hero" size="lg" className="group">
                  {t('hero.ctaStart')}
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" onClick={handleWatchDemo} className="group hover:bg-blue-500">
                <Play className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform " />
                {t('hero.ctaWatch')}
              </Button>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-300 animate-scale-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mb-4 mx-auto">
                      <Icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {isVideoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl mx-4">
            {/* Close Button */}
            <button
              onClick={closeVideo}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
            >
              <X className="h-8 w-8" />
            </button>
            
            {/* Video Container */}
            <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl">
              <div className="aspect-video">
                <video
                  className="w-full h-full object-cover"
                  controls
                  autoPlay
                  muted
                  onEnded={closeVideo}
                >
                  <source src="/demo.mp4" type="video/mp4" />
                  <source src="/demo.webm" type="video/webm" />
                  <source src="/demo.ogg" type="video/ogg" />
                  {t('hero.video.fallback')}
                </video>
              </div>
              
              {/* Video Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <h3 className="text-white text-xl font-semibold mb-2">{t('hero.video.title')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('hero.video.description')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HeroSection;