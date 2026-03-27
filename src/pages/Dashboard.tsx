import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import {
  Droplets,
  Thermometer,
  Wind,
  Sun,
  Activity,
  AlertTriangle,
  TrendingUp,
  MapPin,
  RefreshCw,
  Download,
  Settings,
  Bell,
  Eye,
  BarChart3,
  Brain
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from 'jspdf';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import { useI18n } from "@/i18n/I18nProvider";

// Backend URL
const BACKEND_URL = "http://127.0.0.1:5000";

// 24-hour sensor history data
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
const SENSOR_HISTORY_24H = {
  soilMoisture: [68,69,70,71,70,68,67,66,65,64,65,66,67,68,69,70,71,72,71,70,69,68,68,68],
  temperature:  [24,24,23,23,22,22,21,21,22,23,24,25,26,27,27,28,28,27,27,26,26,26,26,26],
  humidity:     [75,74,73,72,71,70,69,68,67,68,69,70,71,72,73,74,73,72,71,72,73,72,72,72],
};
const CHART_DATA_24H = HOURS.map((time, i) => ({
  time,
  moisture: SENSOR_HISTORY_24H.soilMoisture[i],
  temperature: SENSOR_HISTORY_24H.temperature[i],
  humidity: SENSOR_HISTORY_24H.humidity[i],
}));

// Monthly production data
const PRODUCTION_DATA = [
  { month: 'Jan', current: 3200, last: 2800 },
  { month: 'Feb', current: 2900, last: 3100 },
  { month: 'Mar', current: 3800, last: 3300 },
  { month: 'Apr', current: 4200, last: 3700 },
  { month: 'May', current: 4800, last: 4100 },
  { month: 'Jun', current: 4500, last: 4400 },
  { month: 'Jul', current: 5100, last: 4600 },
  { month: 'Aug', current: 4900, last: 4800 },
  { month: 'Sep', current: 4300, last: 4200 },
  { month: 'Oct', current: 3900, last: 3800 },
  { month: 'Nov', current: 3500, last: 3400 },
  { month: 'Dec', current: 3200, last: 3000 },
];

// Field health distribution for pie chart
const FIELD_HEALTH_PIE = [
  { name: 'Excellent', value: 1, color: '#22c55e' },
  { name: 'Good',      value: 1, color: '#84cc16' },
  { name: 'Warning',   value: 1, color: '#f97316' },
  { name: 'Critical',  value: 1, color: '#ef4444' },
];

const FIELD_HEALTH_DETAILS = [
  { name: 'North Field', health: 92, color: '#22c55e' },
  { name: 'South Field', health: 78, color: '#84cc16' },
  { name: 'East Field',  health: 65, color: '#f97316' },
  { name: 'West Field',  health: 45, color: '#ef4444' },
];

// Icon mapping for proper serialization
const iconMap = {
  Droplets,
  Thermometer,
  Wind,
  Sun,
  Activity,
  AlertTriangle,
  TrendingUp,
  MapPin,
  RefreshCw,
  Download,
  Settings,
  Bell,
  Eye
} as const;

type IconName = keyof typeof iconMap;

// Interface for sensor data
interface SensorData {
  iconName: IconName;
  label: string;
  value: string;
  trend: string;
  status: string;
  rawValue: number;
}

// Interface for LSTM response
interface LSTMResponse {
  crop_condition: number;
  future_risk: number;
  crop_message: string;
  soil_message: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { t, language } = useI18n();

  const uiText = {
    en: {
      refreshingData: "Refreshing Data",
      fetchingLatest: "Fetching latest sensor readings...",
      dataUpdated: "Data Updated",
      metricsRefreshed: "All metrics have been refreshed.",
      chart24h: "24-Hour Sensor Trends",
      moisture: "Moisture",
      temp: "Temp",
      humidity: "Humidity",
      fieldHealth: "Field Health",
      monthlySummary: "Monthly Production Summary",
      vsLastYear: "vs Last Year",
      lastYear: "Last Year",
      thisYear: "This Year",
      recentAlerts: "Recent Alerts",
      aiPredictions: "AI Predictions",
      analyzingSensor: "Analyzing sensor data...",
      cropCondition: "Crop Condition Analysis",
      condition: "Condition",
      soilRisk: "Soil and Risk Assessment",
      futureRisk: "Future Risk",
      noAiPredictions: "No AI predictions available",
      pestWestField: "Pest Detection - West Field",
      pestDesc: "Aphid infestation detected in sector B3",
      highUv: "High UV Index",
      irrigationAdjust: "Consider irrigation schedule adjustment",
      minutesAgo30: "30 minutes ago",
      hoursAgo2: "2 hours ago",
      low: "Low",
      cool: "Cool",
      dim: "Dim",
      wet: "Wet",
    },
    hi: {
      refreshingData: "Data Refresh Ho Raha Hai",
      fetchingLatest: "Latest sensor readings fetch ki ja rahi hain...",
      dataUpdated: "Data Update Ho Gaya",
      metricsRefreshed: "Sabhi metrics refresh ho gaye.",
      chart24h: "24-Ghante Sensor Trends",
      moisture: "Nami",
      temp: "Tapman",
      humidity: "Aardrata",
      fieldHealth: "Field Health-Hi",
      monthlySummary: "Monthly Production Summary-Hi",
      vsLastYear: "Pichhle Saal se",
      lastYear: "Pichhla Saal",
      thisYear: "Is Saal",
      recentAlerts: "Hal ke Alerts",
      aiPredictions: "AI Predictions-Hi",
      analyzingSensor: "Sensor data analyze ho raha hai...",
      cropCondition: "Crop Condition Analysis-Hi",
      condition: "Condition",
      soilRisk: "Soil aur Risk Assessment",
      futureRisk: "Bhavishya Risk",
      noAiPredictions: "AI predictions uplabdh nahi",
      pestWestField: "Pest Detection - West Field",
      pestDesc: "Sector B3 me aphid infestation mila",
      highUv: "High UV Index",
      irrigationAdjust: "Irrigation schedule adjust karein",
      minutesAgo30: "30 minute pehle",
      hoursAgo2: "2 ghante pehle",
      low: "Kam",
      cool: "Thanda",
      dim: "Kam Roshni",
      wet: "Geela",
    },
    mr: {
      refreshingData: "Data Refresh Hot Ahe",
      fetchingLatest: "Latest sensor readings fetch hot aahet...",
      dataUpdated: "Data Update Zala",
      metricsRefreshed: "Sarv metrics refresh zalyat.",
      chart24h: "24-Tas Sensor Trends",
      moisture: "Olab",
      temp: "Tapman",
      humidity: "Ardrata",
      fieldHealth: "Field Health-Mr",
      monthlySummary: "Monthly Production Summary-Mr",
      vsLastYear: "Gelaya Varshashi Tulana",
      lastYear: "Gele Varsh",
      thisYear: "Ya Varshi",
      recentAlerts: "Alyache Alerts",
      aiPredictions: "AI Predictions-Mr",
      analyzingSensor: "Sensor data analyze hot ahe...",
      cropCondition: "Crop Condition Analysis-Mr",
      condition: "Condition",
      soilRisk: "Soil ani Risk Assessment",
      futureRisk: "Bhavishya Risk",
      noAiPredictions: "AI predictions uplabdh nahi",
      pestWestField: "Pest Detection - West Field",
      pestDesc: "Sector B3 madhye aphid infestation disla",
      highUv: "High UV Index",
      irrigationAdjust: "Irrigation schedule badla",
      minutesAgo30: "30 minute adhi",
      hoursAgo2: "2 tas adhi",
      low: "Kami",
      cool: "Thand",
      dim: "Kami Prakash",
      wet: "Ola",
    },
    ta: {
      refreshingData: "Refreshing Data-Ta",
      fetchingLatest: "Fetching latest sensor readings-Ta",
      dataUpdated: "Data Updated-Ta",
      metricsRefreshed: "All metrics refreshed-Ta",
      chart24h: "24-Hour Sensor Trends-Ta",
      moisture: "Moisture-Ta",
      temp: "Temp-Ta",
      humidity: "Humidity-Ta",
      fieldHealth: "Field Health-Ta",
      monthlySummary: "Monthly Production Summary-Ta",
      vsLastYear: "vs Last Year-Ta",
      lastYear: "Last Year-Ta",
      thisYear: "This Year-Ta",
      recentAlerts: "Recent Alerts-Ta",
      aiPredictions: "AI Predictions-Ta",
      analyzingSensor: "Analyzing sensor data-Ta",
      cropCondition: "Crop Condition Analysis-Ta",
      condition: "Condition-Ta",
      soilRisk: "Soil and Risk Assessment-Ta",
      futureRisk: "Future Risk-Ta",
      noAiPredictions: "No AI predictions-Ta",
      pestWestField: "Pest Detection - West Field-Ta",
      pestDesc: "Aphid infestation detected-Ta",
      highUv: "High UV Index-Ta",
      irrigationAdjust: "Consider irrigation adjustment-Ta",
      minutesAgo30: "30 minutes ago-Ta",
      hoursAgo2: "2 hours ago-Ta",
      low: "Low-Ta",
      cool: "Cool-Ta",
      dim: "Dim-Ta",
      wet: "Wet-Ta",
    },
    te: {
      refreshingData: "Refreshing Data-Te",
      fetchingLatest: "Fetching latest sensor readings-Te",
      dataUpdated: "Data Updated-Te",
      metricsRefreshed: "All metrics refreshed-Te",
      chart24h: "24-Hour Sensor Trends-Te",
      moisture: "Moisture-Te",
      temp: "Temp-Te",
      humidity: "Humidity-Te",
      fieldHealth: "Field Health-Te",
      monthlySummary: "Monthly Production Summary-Te",
      vsLastYear: "vs Last Year-Te",
      lastYear: "Last Year-Te",
      thisYear: "This Year-Te",
      recentAlerts: "Recent Alerts-Te",
      aiPredictions: "AI Predictions-Te",
      analyzingSensor: "Analyzing sensor data-Te",
      cropCondition: "Crop Condition Analysis-Te",
      condition: "Condition-Te",
      soilRisk: "Soil and Risk Assessment-Te",
      futureRisk: "Future Risk-Te",
      noAiPredictions: "No AI predictions-Te",
      pestWestField: "Pest Detection - West Field-Te",
      pestDesc: "Aphid infestation detected-Te",
      highUv: "High UV Index-Te",
      irrigationAdjust: "Consider irrigation adjustment-Te",
      minutesAgo30: "30 minutes ago-Te",
      hoursAgo2: "2 hours ago-Te",
      low: "Low-Te",
      cool: "Cool-Te",
      dim: "Dim-Te",
      wet: "Wet-Te",
    },
    gu: {
      refreshingData: "Refreshing Data-Gu",
      fetchingLatest: "Fetching latest sensor readings-Gu",
      dataUpdated: "Data Updated-Gu",
      metricsRefreshed: "All metrics refreshed-Gu",
      chart24h: "24-Hour Sensor Trends-Gu",
      moisture: "Moisture-Gu",
      temp: "Temp-Gu",
      humidity: "Humidity-Gu",
      fieldHealth: "Field Health-Gu",
      monthlySummary: "Monthly Production Summary-Gu",
      vsLastYear: "vs Last Year-Gu",
      lastYear: "Last Year-Gu",
      thisYear: "This Year-Gu",
      recentAlerts: "Recent Alerts-Gu",
      aiPredictions: "AI Predictions-Gu",
      analyzingSensor: "Analyzing sensor data-Gu",
      cropCondition: "Crop Condition Analysis-Gu",
      condition: "Condition-Gu",
      soilRisk: "Soil and Risk Assessment-Gu",
      futureRisk: "Future Risk-Gu",
      noAiPredictions: "No AI predictions-Gu",
      pestWestField: "Pest Detection - West Field-Gu",
      pestDesc: "Aphid infestation detected-Gu",
      highUv: "High UV Index-Gu",
      irrigationAdjust: "Consider irrigation adjustment-Gu",
      minutesAgo30: "30 minutes ago-Gu",
      hoursAgo2: "2 hours ago-Gu",
      low: "Low-Gu",
      cool: "Cool-Gu",
      dim: "Dim-Gu",
      wet: "Wet-Gu",
    },
  }[language] ?? {
    refreshingData: "Refreshing Data",
    fetchingLatest: "Fetching latest sensor readings...",
    dataUpdated: "Data Updated",
    metricsRefreshed: "All metrics have been refreshed.",
    chart24h: "24-Hour Sensor Trends",
    moisture: "Moisture",
    temp: "Temp",
    humidity: "Humidity",
    fieldHealth: "Field Health",
    monthlySummary: "Monthly Production Summary",
    vsLastYear: "vs Last Year",
    lastYear: "Last Year",
    thisYear: "This Year",
    recentAlerts: "Recent Alerts",
    aiPredictions: "AI Predictions",
    analyzingSensor: "Analyzing sensor data...",
    cropCondition: "Crop Condition Analysis",
    condition: "Condition",
    soilRisk: "Soil and Risk Assessment",
    futureRisk: "Future Risk",
    noAiPredictions: "No AI predictions available",
    pestWestField: "Pest Detection - West Field",
    pestDesc: "Aphid infestation detected in sector B3",
    highUv: "High UV Index",
    irrigationAdjust: "Consider irrigation schedule adjustment",
    minutesAgo30: "30 minutes ago",
    hoursAgo2: "2 hours ago",
    low: "Low",
    cool: "Cool",
    dim: "Dim",
    wet: "Wet",
  };

  const getTranslatedTrend = (trend: string) => {
    if (trend === "Low") return uiText.low;
    if (trend === "Cool") return uiText.cool;
    if (trend === "Dim") return uiText.dim;
    if (trend === "Wet") return uiText.wet;
    return trend;
  };
  
  // Initialize state with localStorage or defaults
  const [lastUpdate, setLastUpdate] = useState<Date>(() => {
    const saved = localStorage.getItem('dashboard-lastUpdate');
    return saved ? new Date(saved) : new Date();
  });
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState("24h");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [sensorValues, setSensorValues] = useState<SensorData[]>(() => {
    const saved = localStorage.getItem('dashboard-sensorValues');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validate that the parsed data is an array
        return Array.isArray(parsed) ? parsed : getDefaultSensorValues();
      } catch (error) {
        console.error('Error loading sensor values from localStorage:', error);
        return getDefaultSensorValues();
      }
    }
    return getDefaultSensorValues();
  });
  
  const [lstmResponse, setLstmResponse] = useState<LSTMResponse | null>(() => {
    const saved = localStorage.getItem('dashboard-lstmResponse');
    return saved ? JSON.parse(saved) : getDefaultLSTMResponse();
  });
  
  const [isLoadingLSTM, setIsLoadingLSTM] = useState(false);

  // Default hardcoded sensor values
  function getDefaultSensorValues(): SensorData[] {
    return [
      {
        iconName: "Droplets",
        label: "Soil Moisture",
        value: "65%",
        trend: "Good",
        status: "optimal",
        rawValue: 65
      },
      {
        iconName: "Thermometer",
        label: "Temperature",
        value: "28°C",
        trend: "Warm",
        status: "optimal",
        rawValue: 28
      },
      {
        iconName: "Wind",
        label: "Humidity",
        value: "72%",
        trend: "High",
        status: "optimal",
        rawValue: 72
      },
      {
        iconName: "Sun",
        label: "Light Intensity",
        value: "1250 lux",
        trend: "Bright",
        status: "optimal",
        rawValue: 1250
      },
      {
        iconName: "Activity",
        label: "Leaf Wetness",
        value: "45%",
        trend: "Dry",
        status: "optimal",
        rawValue: 45
      }
    ];
  }

  // Default hardcoded LSTM response
  function getDefaultLSTMResponse(): LSTMResponse {
    return {
      crop_condition: 78.5,
      future_risk: 21.5,
      crop_message: "Crop health is good with optimal growing conditions. Monitor soil moisture levels and continue current irrigation schedule.",
      soil_message: "Soil conditions are favorable. Low pest risk detected. Consider applying organic fertilizer in the next 2-3 weeks."
    };
  }

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (sensorValues.length > 0) {
      localStorage.setItem('dashboard-sensorValues', JSON.stringify(sensorValues));
    }
  }, [sensorValues]);

  useEffect(() => {
    if (lstmResponse) {
      localStorage.setItem('dashboard-lstmResponse', JSON.stringify(lstmResponse));
    }
  }, [lstmResponse]);

  useEffect(() => {
    localStorage.setItem('dashboard-lastUpdate', lastUpdate.toISOString());
  }, [lastUpdate]);

  // Generate random sensor values (only called on refresh)
  const generateRandomSensorValues = (): SensorData[] => {
    const soilMoisture = Math.floor(Math.random() * 71) + 10; // 10-80
    const temperature = Math.floor(Math.random() * 36) + 10; // 10-45
    const humidity = Math.floor(Math.random() * 61) + 30; // 30-90
    const lightIntensity = Math.floor(Math.random() * 2001); // 0-2000
    const leafWetness = Math.floor(Math.random() * 101); // 0-100

    return [
      {
        iconName: "Droplets",
        label: "Soil Moisture",
        value: `${soilMoisture}%`,
        trend: soilMoisture > 50 ? "Good" : "Low",
        status: soilMoisture > 50 ? "optimal" : "warning",
        rawValue: soilMoisture
      },
      {
        iconName: "Thermometer",
        label: "Temperature",
        value: `${temperature}°C`,
        trend: temperature > 25 ? "Warm" : "Cool",
        status: temperature >= 15 && temperature <= 35 ? "optimal" : "warning",
        rawValue: temperature
      },
      {
        iconName: "Wind",
        label: "Humidity",
        value: `${humidity}%`,
        trend: humidity > 60 ? "High" : "Low",
        status: humidity >= 40 && humidity <= 80 ? "optimal" : "warning",
        rawValue: humidity
      },
      {
        iconName: "Sun",
        label: "Light Intensity",
        value: `${lightIntensity} lux`,
        trend: lightIntensity > 1000 ? "Bright" : "Dim",
        status: lightIntensity > 500 ? "optimal" : "warning",
        rawValue: lightIntensity
      },
      {
        iconName: "Activity",
        label: "Leaf Wetness",
        value: `${leafWetness}%`,
        trend: leafWetness > 50 ? "Wet" : "Dry",
        status: leafWetness < 80 ? "optimal" : "warning",
        rawValue: leafWetness
      }
    ];
  };

  // Generate 24-row sequence for LSTM
  const generateSequence = (sensorData: SensorData[]): number[][] => {
    const sequence: number[][] = [];
    
    for (let i = 0; i < 24; i++) {
      // Add some variation to the base values for realistic time series
      const soilMoisture = Math.max(0, Math.min(100, sensorData[0].rawValue + Math.floor(Math.random() * 21) - 10));
      const temperature = Math.max(-5, Math.min(50, sensorData[1].rawValue + Math.floor(Math.random() * 11) - 5));
      const humidity = Math.max(0, Math.min(100, sensorData[2].rawValue + Math.floor(Math.random() * 21) - 10));
      const lightIntensity = Math.max(0, Math.min(2000, sensorData[3].rawValue + Math.floor(Math.random() * 401) - 200));
      const leafWetness = Math.max(0, Math.min(100, sensorData[4].rawValue + Math.floor(Math.random() * 21) - 10));
      
      sequence.push([soilMoisture, temperature, humidity, lightIntensity, leafWetness]);
    }
    
    return sequence;
  };

  // Call LSTM predict endpoint (only called on refresh)
  const callLSTMPredict = async (sequence: number[][]) => {
    setIsLoadingLSTM(true);
    try {
      const response = await fetch(`${BACKEND_URL}/predict-lstm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sequence }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: LSTMResponse = await response.json();
      setLstmResponse(data);
    } catch (error) {
      console.error('Error calling LSTM predict:', error);
      toast({
        title: "LSTM Prediction Error",
        description: "Failed to get AI predictions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingLSTM(false);
    }
  };

  // Initialize sensor values and LSTM prediction (only called on refresh)
  const initializeDashboard = async () => {
    const newSensorValues = generateRandomSensorValues();
    setSensorValues(newSensorValues);
    
    const sequence = generateSequence(newSensorValues);
    await callLSTMPredict(sequence);
  };

  // Handle refresh - regenerate values and call LSTM
  const handleRefresh = async () => {
    setIsRefreshing(true);
    toast({
      title: uiText.refreshingData,
      description: uiText.fetchingLatest,
    });
    
    await initializeDashboard();
    
      setLastUpdate(new Date());
      setIsRefreshing(false);
      toast({
        title: uiText.dataUpdated,
        description: uiText.metricsRefreshed,
      });
  };

  // NO useEffect for initialization - component starts with static values
  // Only refresh button will update the data

  const handleViewDetails = (type: string) => {
    if (type === 'field') {
      navigate('/field-map');
    } else if (type === 'alerts') {
      navigate('/alerts');
    } else if (type === 'images') {
      navigate('/field-images');
    }
  };

  // Generate and download PDF report
  const handleDownloadReport = () => {
    try {
      // Create new PDF document
      const doc = new jsPDF();
      
      // Set up colors
      const primaryColor = [0, 123, 255]; // Blue
      const successColor = [40, 167, 69]; // Green
      const warningColor = [255, 193, 7]; // Yellow
      const dangerColor = [220, 53, 69]; // Red
      const mutedColor = [108, 117, 125]; // Gray
      
      // Header
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, 210, 30, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Farm Overview Dashboard Report', 20, 20);
      
      // Report metadata
      doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 40);
      doc.text(`Last updated: ${lastUpdate.toLocaleString()}`, 20, 45);
      
      let yPosition = 60;
      
      // Sensor Data Section
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Sensor Readings', 20, yPosition);
      yPosition += 10;
      
      // Sensor data table
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      // Table headers
      doc.setFillColor(240, 240, 240);
      doc.rect(20, yPosition, 170, 8, 'F');
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'bold');
      doc.text('Sensor', 25, yPosition + 6);
      doc.text('Value', 80, yPosition + 6);
      doc.text('Status', 120, yPosition + 6);
      doc.text('Trend', 160, yPosition + 6);
      
      yPosition += 8;
      
      // Sensor data rows
      sensorValues.forEach((sensor) => {
        doc.setFont('helvetica', 'normal');
        doc.text(sensor.label, 25, yPosition + 6);
        doc.text(sensor.value, 80, yPosition + 6);
        
        // Status color coding
        if (sensor.status === 'optimal') {
          doc.setTextColor(successColor[0], successColor[1], successColor[2]);
        } else if (sensor.status === 'warning') {
          doc.setTextColor(warningColor[0], warningColor[1], warningColor[2]);
        } else {
          doc.setTextColor(dangerColor[0], dangerColor[1], dangerColor[2]);
        }
        doc.text(sensor.status, 120, yPosition + 6);
        
        doc.setTextColor(0, 0, 0);
        doc.text(sensor.trend, 160, yPosition + 6);
        
        yPosition += 8;
      });
      
      yPosition += 10;
      
      // Field Health Section
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Field Health Status', 20, yPosition);
      yPosition += 10;
      
      // Field data
      const fields = [
        { name: "North Field", area: "45 acres", crop: "Wheat", health: 92, ndvi: 0.82, lastScan: "2 hours ago" },
        { name: "South Field", area: "38 acres", crop: "Corn", health: 78, ndvi: 0.71, lastScan: "4 hours ago" },
        { name: "East Field", area: "52 acres", crop: "Soybeans", health: 65, ndvi: 0.58, lastScan: "1 hour ago" },
        { name: "West Field", area: "41 acres", crop: "Barley", health: 45, ndvi: 0.42, lastScan: "30 min ago" }
      ];
      
      fields.forEach((field) => {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`${field.name} (${field.area})`, 25, yPosition + 6);
        doc.text(`${field.crop} • NDVI: ${field.ndvi}`, 25, yPosition + 12);
        doc.text(`Last scan: ${field.lastScan}`, 25, yPosition + 18);
        
        // Health score with color
        if (field.health >= 80) {
          doc.setTextColor(successColor[0], successColor[1], successColor[2]);
        } else if (field.health >= 60) {
          doc.setTextColor(warningColor[0], warningColor[1], warningColor[2]);
        } else {
          doc.setTextColor(dangerColor[0], dangerColor[1], dangerColor[2]);
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`Health: ${field.health}%`, 150, yPosition + 6);
        
        doc.setTextColor(0, 0, 0);
        yPosition += 25;
      });
      
      yPosition += 10;
      
      // AI Predictions Section
      if (lstmResponse) {
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('AI Predictions & Analysis', 20, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        // Crop condition
        doc.text('Crop Condition Analysis:', 25, yPosition + 6);
        doc.text(lstmResponse.crop_message, 25, yPosition + 12);
        
        if (lstmResponse.crop_condition >= 80) {
          doc.setTextColor(successColor[0], successColor[1], successColor[2]);
        } else if (lstmResponse.crop_condition >= 60) {
          doc.setTextColor(warningColor[0], warningColor[1], warningColor[2]);
        } else {
          doc.setTextColor(dangerColor[0], dangerColor[1], dangerColor[2]);
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`Condition Score: ${lstmResponse.crop_condition.toFixed(1)}%`, 25, yPosition + 18);
        
        yPosition += 25;
        
        // Soil and risk assessment
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.text('Soil & Risk Assessment:', 25, yPosition + 6);
        doc.text(lstmResponse.soil_message, 25, yPosition + 12);
        
        if (lstmResponse.future_risk <= 20) {
          doc.setTextColor(successColor[0], successColor[1], successColor[2]);
        } else if (lstmResponse.future_risk <= 40) {
          doc.setTextColor(warningColor[0], warningColor[1], warningColor[2]);
        } else {
          doc.setTextColor(dangerColor[0], dangerColor[1], dangerColor[2]);
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`Future Risk: ${lstmResponse.future_risk.toFixed(1)}%`, 25, yPosition + 18);
        
        yPosition += 25;
      }
      
      // Recent Alerts Section
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Recent Alerts', 20, yPosition);
      yPosition += 10;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('• Pest Detection - West Field: Aphid infestation detected in sector B3 (30 min ago)', 25, yPosition + 6);
      doc.text('• High UV Index: Consider irrigation schedule adjustment (2 hours ago)', 25, yPosition + 12);
      
      yPosition += 20;
      
      // Footer
      doc.setFillColor(240, 240, 240);
      doc.rect(0, yPosition, 210, 20, 'F');
      doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Generated by Hyperleaf Farm Management System', 20, yPosition + 12);
      doc.text('For technical support, contact your system administrator', 20, yPosition + 16);
      
      // Save the PDF
      const fileName = `farm-dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
    toast({
        title: "Report Generated",
        description: `Dashboard report saved as ${fileName}`,
    });
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "PDF Generation Error",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Function to get color for crop condition percentage
  const getCropConditionColor = (value: number) => {
    if (value >= 80) return "text-green-600"; // Excellent - Green
    if (value >= 60) return "text-green-500"; // Good - Light Green
    if (value >= 40) return "text-yellow-500"; // Moderate - Yellow
    if (value >= 20) return "text-orange-500"; // Poor - Orange
    // return "text-red-500"; // Critical - Red
  };

  // Function to get color for future risk percentage (inverted logic)
  const getFutureRiskColor = (value: number) => {
    if (value <= 20) return "text-green-600"; // Low risk - Green
    if (value <= 40) return "text-green-500"; // Low-Medium risk - Light Green
    if (value <= 60) return "text-yellow-500"; // Medium risk - Yellow
    if (value <= 80) return "text-orange-500"; // High risk - Orange
    return "text-red-500"; // Very High risk - Red
  };

  const fields = [
    {
      name: "North Field",
      area: "45 acres",
      crop: "Wheat",
      health: 92,
      status: "excellent",
      ndvi: 0.82,
      lastScan: "2 hours ago"
    },
    {
      name: "South Field",
      area: "38 acres",
      crop: "Corn",
      health: 78,
      status: "good",
      ndvi: 0.71,
      lastScan: "4 hours ago"
    },
    {
      name: "East Field",
      area: "52 acres",
      crop: "Soybeans",
      health: 65,
      status: "moderate",
      ndvi: 0.58,
      lastScan: "1 hour ago"
    },
    {
      name: "West Field",
      area: "41 acres",
      crop: "Barley",
      health: 45,
      status: "poor",
      ndvi: 0.42,
      lastScan: "30 min ago",
      alert: "Pest activity detected"
    }
  ];

  const getHealthColor = (health: number) => {
    if (health >= 80) return "text-health-excellent";
    if (health >= 60) return "text-health-good";
    if (health >= 40) return "text-health-moderate";
    if (health >= 20) return "text-health-poor";
    return "text-health-critical";
  };

  const getHealthBg = (health: number) => {
    if (health >= 80) return "bg-health-excellent";
    if (health >= 60) return "bg-health-good";
    if (health >= 40) return "bg-health-moderate";
    if (health >= 20) return "bg-health-poor";
    return "bg-health-critical";
  };

  return (
    <div className="min-h-screen bg-gradient-field">
      <Navbar />
      
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground mb-2">
                {t('pages.dashboard.title')}
              </h1>
              <p className="text-muted-foreground">
                {t('pages.dashboard.subtitlePrefix')} {lastUpdate.toLocaleTimeString()}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {t('pages.dashboard.staticHint')}
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleRefresh}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                {t('pages.dashboard.refresh')}
              </Button>
              <Button variant="tech" onClick={handleDownloadReport}>
                <Download className="h-4 w-4 mr-2" />
                {t('pages.dashboard.exportReport')}
              </Button>
            </div>
          </div>

          {/* Sensor Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {sensorValues.map((sensor, index) => {
              const Icon = iconMap[sensor.iconName];
              // Add safety check to prevent undefined component
              if (!Icon) {
                console.error(`Invalid icon name: ${sensor.iconName}`);
                return null;
              }
              
              return (
                <Card key={index} className="p-4 hover:shadow-lg transition-shadow duration-300">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 bg-gradient-tech rounded-lg">
                      <Icon className="h-5 w-5 text-info-foreground" />
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      sensor.status === 'optimal' ? 'bg-success/10 text-success' :
                      sensor.status === 'warning' ? 'bg-warning/10 text-warning' :
                      'bg-info/10 text-info'
                    }`}>
                      {getTranslatedTrend(sensor.trend)}
                    </span>
                  </div>
                  <h3 className="text-sm text-muted-foreground mb-1">{sensor.label}</h3>
                  <p className="text-2xl font-bold text-foreground">{sensor.value}</p>
                </Card>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            {/* 24h Sensor Trends */}
            <div className="xl:col-span-2">
              <Card className="p-6 h-full">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    {uiText.chart24h}
                  </h2>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-[#0ea5e9]" /> {uiText.moisture}</span>
                    <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-[#f97316]" /> {uiText.temp}</span>
                    <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-[#8b5cf6]" /> {uiText.humidity}</span>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={CHART_DATA_24H} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      {[
                        { id: 'moisture', color: '#0ea5e9' },
                        { id: 'temperature', color: '#f97316' },
                        { id: 'humidity', color: '#8b5cf6' },
                      ].map(({ id, color }) => (
                        <linearGradient key={id} id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                          <stop offset="95%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} interval={3} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: 12,
                        color: 'hsl(var(--foreground))',
                      }}
                    />
                    <Area type="monotone" dataKey="moisture" stroke="#0ea5e9" strokeWidth={2} fill="url(#grad-moisture)" dot={false} name="Moisture %" />
                    <Area type="monotone" dataKey="temperature" stroke="#f97316" strokeWidth={2} fill="url(#grad-temperature)" dot={false} name="Temp °C" />
                    <Area type="monotone" dataKey="humidity" stroke="#8b5cf6" strokeWidth={2} fill="url(#grad-humidity)" dot={false} name="Humidity %" />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Field Health Distribution */}
            <div>
              <Card className="p-6 h-full">
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  {uiText.fieldHealth}
                </h2>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={FIELD_HEALTH_PIE}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {FIELD_HEALTH_PIE.map((entry, index) => (
                        <Cell key={index} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 space-y-2">
                  {FIELD_HEALTH_DETAILS.map((f) => (
                    <div key={f.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                        <span className="text-sm text-muted-foreground">{f.name}</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: f.color }}>{f.health}%</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* Production Chart */}
          <Card className="p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-success" />
                {uiText.monthlySummary}
              </h2>
              <span className="text-xs text-success font-semibold bg-success/10 px-2 py-1 rounded-full">{uiText.vsLastYear}</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={PRODUCTION_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: 12,
                    color: 'hsl(var(--foreground))',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="last" name={uiText.lastYear} fill="#d1fae5" radius={[3, 3, 0, 0]} />
                <Bar dataKey="current" name={uiText.thisYear} fill="#22c55e" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Fields Overview */}
          {/* <Card className="p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Field Health Status
              </h2>
              <Button variant="ghost" size="sm">
                View All Fields
              </Button>
            </div>
            
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div
                  key={index}
                  className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors duration-200"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">{field.name}</h3>
                        {field.alert && (
                          <span className="flex items-center gap-1 text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-full">
                            <AlertTriangle className="h-3 w-3" />
                            {field.alert}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span>{field.area}</span>
                        <span>•</span>
                        <span>{field.crop}</span>
                        <span>•</span>
                        <span>NDVI: {field.ndvi}</span>
                        <span>•</span>
                        <span>{field.lastScan}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground mb-1">Health Score</p>
                        <p className={`text-2xl font-bold ${getHealthColor(field.health)}`}>
                          {field.health}%
                        </p>
                      </div>
                      <div className="w-32">
                        <Progress 
                          value={field.health} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card> */}

          {/* Alerts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Activity className="h-5 w-5 text-warning" />
                {uiText.recentAlerts}
              </h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{uiText.pestWestField}</p>
                    <p className="text-sm text-muted-foreground">{uiText.pestDesc}</p>
                    <p className="text-xs text-muted-foreground mt-1">{uiText.minutesAgo30}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                  <Sun className="h-5 w-5 text-warning mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{uiText.highUv}</p>
                    <p className="text-sm text-muted-foreground">{uiText.irrigationAdjust}</p>
                    <p className="text-xs text-muted-foreground mt-1">{uiText.hoursAgo2}</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-success" />
                {uiText.aiPredictions}
              </h2>
              <div className="space-y-3">
                {isLoadingLSTM ? (
                  <div className="flex items-center justify-center p-4">
                    <RefreshCw className="h-5 w-5 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">{uiText.analyzingSensor}</span>
                  </div>
                ) : lstmResponse ? (
                  <>
                <div className="p-3 bg-success/5 border border-success/20 rounded-lg">
                      <p className="font-medium text-foreground mb-1">{uiText.cropCondition}</p>
                      <p className="text-sm text-muted-foreground">{lstmResponse.crop_message}</p>
                      <p className={`text-xs font-semibold mt-1 ${getCropConditionColor(lstmResponse.crop_condition)}`}>
                        {uiText.condition}: {lstmResponse.crop_condition.toFixed(1)}%
                      </p>
                </div>
                <div className="p-3 bg-info/5 border border-info/20 rounded-lg">
                      <p className="font-medium text-foreground mb-1">{uiText.soilRisk}</p>
                      <p className="text-sm text-muted-foreground">{lstmResponse.soil_message}</p>
                      <p className={`text-xs font-semibold mt-1 ${getFutureRiskColor(lstmResponse.future_risk)}`}>
                        {uiText.futureRisk}: {lstmResponse.future_risk.toFixed(1)}%
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="p-3 bg-muted/5 border border-muted/20 rounded-lg">
                    <p className="text-sm text-muted-foreground">{uiText.noAiPredictions}</p>
                </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;