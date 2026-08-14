export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  auth_provider: string;
  profile_image?: string;
  role: string;
  preferred_language: 'en' | 'ta';
  created_at: string;
  updated_at?: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SendOTPResponse {
  message: string;
  phone: string;
  cooldown_seconds: number;
  expires_in_seconds: number;
  dev_otp?: string;
}

export interface TopPrediction {
  crop: string;
  disease: string;
  confidence: number;
  status: 'Healthy' | 'Diseased';
  severity: 'None' | 'Low' | 'Moderate' | 'High' | 'Severe';
}

export interface ClinicalInfo {
  symptoms?: string;
  causes?: string;
  prevention?: string;
  treatment?: string;
  tamil_name?: string;
  tamil_treatment?: string;
}

export interface PredictionResponse {
  id: string;
  crop?: string;
  crop_name?: string;
  disease?: string;
  disease_name?: string;
  confidence: number;
  severity: 'None' | 'Low' | 'Moderate' | 'High' | 'Severe' | string;
  status: 'Healthy' | 'Diseased' | string;
  image_url?: string;
  image_path?: string;
  heatmap_url?: string;
  heatmap_path?: string;
  clinical_info?: ClinicalInfo;
  top_predictions?: TopPrediction[];
  user_notes?: string;
  created_at: string;
}

export interface DashboardStats {
  total_scans: number;
  healthy_scans: number;
  diseased_scans: number;
  avg_confidence: number;
}

export interface Crop {
  id: string;
  crop_name: string;
  scientific_name?: string;
  description?: string;
  image_url?: string;
  category?: string;
  disease_count?: number;
  created_at: string;
  diseases?: Disease[];
}

export interface Disease {
  id: string;
  crop_id: string;
  crop_name?: string;
  disease_name: string;
  raw_class_name: string;
  is_healthy: string;
  symptoms?: string;
  causes?: string;
  prevention?: string;
  treatment?: string;
  severity: string;
  image_url?: string;
  created_at: string;
}

export interface AssistantChatResponse {
  reply: string;
  language: string;
  suggested_actions: string[];
  related_crops: string[];
  timestamp: string;
}

export interface AdminStats {
  overview: {
    total_users: number;
    total_predictions: number;
    total_crops: number;
    total_diseases: number;
    healthy_scans: number;
    diseased_scans: number;
    average_confidence: number;
    model_precision: number;
    model_recall: number;
    f1_score: number;
    architecture: string;
  };
  top_diseases: { name: string; count: number }[];
  top_crops: { name: string; count: number }[];
  recent_activity: {
    id: string;
    crop: string;
    disease: string;
    confidence: number;
    status: string;
    severity: string;
    created_at: string;
  }[];
}
