import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { fetchWithCMSCache, invalidateCMSCache } from '../utils/cmsCache';
import { clearStoredAuthTokens, isJwtExpired } from '../utils/jwt';

const PLACEHOLDER_DOMAINS = ['your-portfolio.vercel.app', 'your-preview-url.vercel.app'];
const LOCALHOST_URL_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;

function isPlaceholderOrInvalidUrl(
  url: string | undefined,
  isProd: boolean,
  currentHostname?: string
): boolean {
  if (!url) return true;
  if (PLACEHOLDER_DOMAINS.some((domain) => url.includes(domain))) return true;
  if (LOCALHOST_URL_RE.test(url)) {
    if (isProd) return true;
    if (currentHostname && currentHostname !== 'localhost' && currentHostname !== '127.0.0.1') {
      return true;
    }
  }
  return false;
}

export interface ResolveApiBaseUrlOptions {
  isProd?: boolean;
  viteAppEnv?: string;
  viteApiUrl?: string;
  viteApiUrlDev?: string;
  viteApiUrlPreview?: string;
  viteApiUrlProd?: string;
  hostname?: string;
}

export function resolveApiBaseUrl(options: ResolveApiBaseUrlOptions = {}): string {
  const isProd = options.isProd ?? Boolean(import.meta.env.PROD);
  const rawEnv = options.viteAppEnv ?? (import.meta.env.VITE_APP_ENV as string | undefined);
  const appEnv = isProd
    ? (rawEnv === 'preview' ? 'preview' : 'production')
    : (rawEnv || 'development');

  const hostname =
    options.hostname ?? (typeof window !== 'undefined' ? window.location.hostname : undefined);

  const viteApiUrlProd =
    options.viteApiUrlProd ?? (import.meta.env.VITE_API_URL_PROD as string | undefined);
  const viteApiUrlPreview =
    options.viteApiUrlPreview ?? (import.meta.env.VITE_API_URL_PREVIEW as string | undefined);
  const viteApiUrlDev =
    options.viteApiUrlDev ?? (import.meta.env.VITE_API_URL_DEV as string | undefined);
  const viteApiUrl = options.viteApiUrl ?? (import.meta.env.VITE_API_URL as string | undefined);

  const candidates = [
    appEnv === 'production' ? viteApiUrlProd : undefined,
    appEnv === 'preview' ? viteApiUrlPreview : undefined,
    appEnv === 'development' ? viteApiUrlDev : undefined,
    viteApiUrl,
  ];

  for (const candidate of candidates) {
    if (!isPlaceholderOrInvalidUrl(candidate, isProd, hostname)) {
      return candidate as string;
    }
  }

  return '/api';
}

const currentIsProd = Boolean(import.meta.env.PROD);
const currentAppEnv = currentIsProd
  ? ((import.meta.env.VITE_APP_ENV as string | undefined) === 'preview' ? 'preview' : 'production')
  : ((import.meta.env.VITE_APP_ENV as string | undefined) || 'development');
const currentHostname = typeof window !== 'undefined' ? window.location.hostname : undefined;

const rawAppUrl =
  (currentAppEnv === 'production' && (import.meta.env.VITE_APP_URL_PROD as string | undefined)) ||
  (currentAppEnv === 'preview' && (import.meta.env.VITE_APP_URL_PREVIEW as string | undefined)) ||
  (currentAppEnv === 'development' && (import.meta.env.VITE_APP_URL_DEV as string | undefined)) ||
  (import.meta.env.VITE_APP_URL as string | undefined);

// Frontend app URL by environment (used for redirects)
const APP_URL = isPlaceholderOrInvalidUrl(rawAppUrl, currentIsProd, currentHostname)
  ? undefined
  : rawAppUrl;

// API base URL by environment
const API_BASE_URL = resolveApiBaseUrl();

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 120000, // 2 minutes for AI requests
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add non-expired auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('cms-auth-token');
        if (token) {
          if (isJwtExpired(token)) {
            clearStoredAuthTokens();
          } else {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        // Handle expired/invalid JWT and other 401 auth errors
        if (
          error.response?.status === 401 ||
          error.response?.data?.code === 'TOKEN_EXPIRED' ||
          error.response?.data?.message?.includes('Token expired') ||
          error.response?.data?.message?.includes('Invalid token') ||
          error.response?.data?.message?.includes('JsonWebTokenError') ||
          error.response?.data?.message?.includes('invalid signature')
        ) {
          clearStoredAuthTokens();

          // Only redirect to login if we're in the CMS area
          if (
            typeof window !== 'undefined' &&
            window.location.pathname.startsWith('/cms/') &&
            window.location.pathname !== '/cms/login'
          ) {
            const isExpired =
              error.response?.data?.code === 'TOKEN_EXPIRED' ||
              Boolean(error.response?.data?.message?.toLowerCase?.().includes('expired'));
            const loginPath = isExpired ? '/cms/login?reason=expired' : '/cms/login';
            if (APP_URL) {
              window.location.href = `${APP_URL.replace(/\/$/, '')}${loginPath}`;
            } else {
              window.location.href = loginPath;
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic HTTP methods
  async post(url: string, data?: any) {
    const response = await this.api.post(url, data);
    return response.data;
  }

  // Auth methods
  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password });
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('cms-auth-token', response.data.data.token);
      localStorage.setItem('cms-user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  }

  async logout() {
    try {
      await this.api.post('/auth/logout');
    } finally {
      clearStoredAuthTokens();
    }
  }

  async getCurrentUser() {
    const response = await this.api.get('/auth/me');
    return response.data;
  }

  // About methods
  async getAbout() {
    const response = await this.api.get('/about');
    return response.data;
  }

  async updateAbout(data: {
    description: string;
    imageURL?: string;
    imageCloudinaryId?: string | null;
    cvURL?: string | null;
    cvCloudinaryId?: string | null;
    name?: string;
    fullName?: string;
    location?: string;
    email?: string;
    heroHeadline?: string;
    heroSubheadline?: string;
    yearsExperience?: string;
    yearsExperienceLabel?: string;
    selectedProjectsLabel?: string;
    degreesCount?: string;
    degreesLabel?: string;
    workProcessTitle?: string;
    workProcessSubtitle?: string;
    resumeSummary?: string;
    contactHeading?: string;
    contactSubtext?: string;
    footerCtaHeading?: string;
    footerBio?: string;
  }) {
    const response = await this.api.put('/about', data);
    return response.data;
  }

  // Tech Tools methods
  async getTechTools(publishedOnly = false) {
    const response = await this.api.get('/tech-tools', {
      params: publishedOnly ? { published: 'true' } : undefined
    });
    return response.data;
  }

  async createTechTool(data: { title: string; imageURL: string; imageCloudinaryId?: string; order?: number; isPublished?: boolean }) {
    const response = await this.api.post('/tech-tools', data);
    return response.data;
  }

  async updateTechTool(id: string, data: { title?: string; imageURL?: string; imageCloudinaryId?: string; order?: number; isPublished?: boolean }) {
    const response = await this.api.put(`/tech-tools/${id}`, data);
    return response.data;
  }

  async deleteTechTool(id: string) {
    const response = await this.api.delete(`/tech-tools/${id}`);
    return response.data;
  }

  async syncSkillsFromPortfolios(): Promise<{ success: boolean; message: string; data: any }> {
    const response = await this.api.post('/tech-tools/sync-from-portfolios');
    return response.data;
  }

  // Education methods
  async getEducation() {
    const response = await this.api.get('/education');
    return response.data;
  }

  async createEducation(data: {
    title: string;
    institution: string;
    startDate: string;
    endDate?: string;
    description?: string;
    link?: string;
  }) {
    const response = await this.api.post('/education', data);
    return response.data;
  }

  async updateEducation(id: string, data: {
    title?: string;
    institution?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
    link?: string;
  }) {
    const response = await this.api.put(`/education/${id}`, data);
    return response.data;
  }

  async deleteEducation(id: string) {
    const response = await this.api.delete(`/education/${id}`);
    return response.data;
  }

  // Portfolio methods
  async getPortfolios(publishedOnly = false) {
    const params = publishedOnly ? { published: 'true' } : {};
    const response = await this.api.get('/portfolio', { params });
    return response.data;
  }

  async getPortfolio(id: string) {
    const response = await this.api.get(`/portfolio/${id}`);
    return response.data;
  }

  async createPortfolio(data: {
    title: string;
    desc: string;
    projectDetails?: string;
    linkTo?: string;
    imageURL: string;
    imageCloudinaryId?: string;
    videoURL?: string | null;
    videoCloudinaryId?: string | null;
    tech?: string[];
    roles?: string[];
    order?: number;
    isPublished?: boolean;
    // New fields
    isPasswordProtected?: boolean;
    password?: string | null;
    isPinned?: boolean;
    year?: string | null;
    relatedExperience?: string | { _id?: string; id?: string; companyName?: string; title?: string } | null;
    relatedExperienceCompany?: string | null;
    relatedEducation?: string | { _id?: string; id?: string; institution?: string; title?: string } | null;
    relatedEducationInstitution?: string | null;
  }) {
    const response = await this.api.post('/portfolio', data);
    return response.data;
  }

  async updatePortfolio(id: string, data: {
    title?: string;
    desc?: string;
    projectDetails?: string;
    linkTo?: string;
    imageURL?: string;
    imageCloudinaryId?: string;
    videoURL?: string | null;
    videoCloudinaryId?: string | null;
    tech?: string[];
    roles?: string[];
    order?: number;
    isPublished?: boolean;
    // New fields
    isPasswordProtected?: boolean;
    password?: string | null;
    isPinned?: boolean;
    year?: string | null;
    relatedExperience?: string | { _id?: string; id?: string; companyName?: string; title?: string } | null;
    relatedExperienceCompany?: string | null;
    relatedEducation?: string | { _id?: string; id?: string; institution?: string; title?: string } | null;
    relatedEducationInstitution?: string | null;
  }) {
    const response = await this.api.put(`/portfolio/${id}`, data);
    return response.data;
  }

  async deletePortfolio(id: string) {
    const response = await this.api.delete(`/portfolio/${id}`);
    return response.data;
  }

  // Contact methods
  async getContacts() {
    const response = await this.api.get('/contact');
    return response.data;
  }

  async createContact(data: { name: string; email: string; message: string }) {
    const response = await this.api.post('/contact', data);
    return response.data;
  }

  async markContactAsRead(id: string) {
    const response = await this.api.put(`/contact/${id}/read`);
    return response.data;
  }

  async markContactAsReplied(id: string) {
    const response = await this.api.put(`/contact/${id}/reply`);
    return response.data;
  }

  async deleteContact(id: string) {
    const response = await this.api.delete(`/contact/${id}`);
    return response.data;
  }

  async deleteAllContacts() {
    const response = await this.api.delete('/contact');
    return response.data;
  }

  async getContactStats() {
    const response = await this.api.get('/contact/stats');
    return response.data;
  }

  private isCloudinaryClientError(error: unknown): boolean {
    return (
      axios.isAxiosError(error) &&
      Boolean(error.response?.status && error.response.status >= 400 && error.response.status < 500) &&
      Boolean(error.config?.url?.includes('cloudinary.com'))
    );
  }

  // File upload methods
  async uploadProfileImage(file: File) {
    try {
      const result = await this.uploadDirectFileToCloudinary(file, 'profiles');
      return {
        success: true,
        message: 'Profile image uploaded successfully',
        data: {
          imageURL: result.url,
          imageCloudinaryId: result.cloudinaryId,
        },
      };
    } catch (directUploadError) {
      if (this.isCloudinaryClientError(directUploadError)) {
        throw directUploadError;
      }
      console.warn('Direct Cloudinary profile upload unavailable, falling back to server upload:', directUploadError);
    }

    const formData = new FormData();
    formData.append('image', file);
    const response = await this.api.post('/upload/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async uploadPortfolioImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await this.api.post('/upload/portfolio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  private optimizeCloudinaryVideoUrl(url: string): string {
    if (!url || typeof url !== 'string') return url;
    if (url.includes('res.cloudinary.com') && url.includes('/video/upload/') && !url.includes('q_auto')) {
      return url.replace('/video/upload/', '/video/upload/q_auto,f_auto,w_1920,c_limit/');
    }
    return url;
  }

  async getUploadSignature(folder = 'portfolio-videos') {
    const response = await this.api.get('/upload/signature', {
      params: { folder },
    });
    return response.data;
  }

  async uploadPortfolioVideo(file: File) {
    try {
      const sigResponse = await this.getUploadSignature('portfolio-videos');
      if (sigResponse?.success && sigResponse.data) {
        const { signature, timestamp, apiKey, cloudName, folder } = sigResponse.data;
        const directFormData = new FormData();
        directFormData.append('file', file);
        directFormData.append('api_key', apiKey);
        directFormData.append('timestamp', String(timestamp));
        directFormData.append('signature', signature);
        directFormData.append('folder', folder);

        const cloudinaryResponse = await axios.post(
          `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
          directFormData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            timeout: 300000,
          }
        );

        const rawUrl = cloudinaryResponse.data.secure_url || cloudinaryResponse.data.url;
        return {
          success: true,
          message: 'Portfolio video uploaded and optimized successfully',
          data: {
            videoURL: this.optimizeCloudinaryVideoUrl(rawUrl),
            videoCloudinaryId: cloudinaryResponse.data.public_id,
          },
        };
      }
    } catch (directUploadError) {
      if (
        axios.isAxiosError(directUploadError) &&
        directUploadError.response?.status &&
        directUploadError.response.status >= 400 &&
        directUploadError.response.status < 500 &&
        directUploadError.config?.url?.includes('cloudinary.com')
      ) {
        throw directUploadError;
      }
      console.warn('Direct Cloudinary upload unavailable, falling back to server upload:', directUploadError);
    }

    const formData = new FormData();
    formData.append('video', file);
    const response = await this.api.post('/upload/portfolio-video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 300000, // 5 minutes for video uploads
    });
    return response.data;
  }

  async uploadDirectFileToCloudinary(
    file: File,
    folder = 'editor-media',
    prefetchedSig?: { signature: string; timestamp: number; apiKey: string; cloudName: string; folder: string }
  ): Promise<{ url: string; cloudinaryId: string; mediaType: 'image' | 'video' }> {
    let sigData = prefetchedSig;
    if (!sigData) {
      const sigResponse = await this.getUploadSignature(folder);
      if (!sigResponse?.success || !sigResponse.data) {
        throw new Error('Failed to obtain upload signature');
      }
      sigData = sigResponse.data;
    }

    if (!sigData) {
      throw new Error('Failed to obtain upload signature');
    }

    const { signature, timestamp, apiKey, cloudName, folder: targetFolder } = sigData;
    const directFormData = new FormData();
    directFormData.append('file', file);
    directFormData.append('api_key', apiKey);
    directFormData.append('timestamp', String(timestamp));
    directFormData.append('signature', signature);
    directFormData.append('folder', targetFolder);

    const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|mkv|m4v)$/i.test(file.name);
    const endpointType = isVideo ? 'video' : 'auto';

    const cloudinaryResponse = await axios.post(
      `https://api.cloudinary.com/v1_1/${cloudName}/${endpointType}/upload`,
      directFormData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 300000,
      }
    );

    const rawUrl = cloudinaryResponse.data.secure_url || cloudinaryResponse.data.url;
    const mediaType: 'image' | 'video' = cloudinaryResponse.data.resource_type === 'video' || isVideo ? 'video' : 'image';
    const finalUrl = mediaType === 'video' ? this.optimizeCloudinaryVideoUrl(rawUrl) : rawUrl;

    return {
      url: finalUrl,
      cloudinaryId: cloudinaryResponse.data.public_id,
      mediaType,
    };
  }

  async uploadCV(file: File): Promise<{ url: string; cloudinaryId: string }> {
    const sigResponse = await this.getUploadSignature('cv');
    if (!sigResponse?.success || !sigResponse.data) {
      throw new Error('Failed to obtain upload signature for CV');
    }
    const { signature, timestamp, apiKey, cloudName, folder } = sigResponse.data;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('signature', signature);
    formData.append('folder', folder);

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      }
    );

    return {
      url: response.data.secure_url || response.data.url,
      cloudinaryId: response.data.public_id,
    };
  }

  async uploadEditorMedia(file: File) {
    try {
      const result = await this.uploadDirectFileToCloudinary(file, 'editor-media');
      return {
        success: true,
        message: 'Editor media uploaded successfully',
        data: result,
      };
    } catch (directUploadError) {
      if (
        axios.isAxiosError(directUploadError) &&
        directUploadError.response?.status &&
        directUploadError.response.status >= 400 &&
        directUploadError.response.status < 500 &&
        directUploadError.config?.url?.includes('cloudinary.com')
      ) {
        throw directUploadError;
      }
      console.warn('Direct Cloudinary editor media upload unavailable, falling back to server upload:', directUploadError);
    }

    const formData = new FormData();
    formData.append('media', file);
    const response = await this.api.post('/upload/editor-media', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 300000,
    });
    return response.data;
  }

  async uploadEditorGallery(files: File[]) {
    try {
      const sigResponse = await this.getUploadSignature('editor-gallery');
      if (sigResponse?.success && sigResponse.data) {
        const sigData = sigResponse.data;
        const uploadedItems = await Promise.all(
          files.map((file) => this.uploadDirectFileToCloudinary(file, 'editor-gallery', sigData))
        );
        return {
          success: true,
          message: 'Gallery media uploaded successfully',
          data: uploadedItems,
        };
      }
    } catch (directUploadError) {
      if (
        axios.isAxiosError(directUploadError) &&
        directUploadError.response?.status &&
        directUploadError.response.status >= 400 &&
        directUploadError.response.status < 500 &&
        directUploadError.config?.url?.includes('cloudinary.com')
      ) {
        throw directUploadError;
      }
      console.warn('Direct Cloudinary editor gallery upload unavailable, falling back to server upload:', directUploadError);
    }

    const formData = new FormData();
    files.forEach((file) => formData.append('media', file));
    const response = await this.api.post('/upload/editor-gallery', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 300000,
    });
    return response.data;
  }

  async uploadTechToolImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await this.api.post('/upload/tech-tool', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async deleteImage(cloudinaryId: string) {
    const response = await this.api.delete(`/upload/${cloudinaryId}`);
    return response.data;
  }

  // Role methods
  async getRoles() {
    const response = await this.api.get('/roles');
    return response.data;
  }

  async createRole(data: {
    title: string;
    description?: string;
    color?: string;
    order?: number;
  }) {
    const response = await this.api.post('/roles', data);
    return response.data;
  }

  async updateRole(id: string, data: {
    title?: string;
    description?: string;
    color?: string;
    order?: number;
  }) {
    const response = await this.api.put(`/roles/${id}`, data);
    return response.data;
  }

  async deleteRole(id: string) {
    const response = await this.api.delete(`/roles/${id}`);
    return response.data;
  }

  // AI methods
  async rewriteProjectDetails(data: { projectDetails: string; projectTitle: string }) {
    const response = await this.api.post('/ai/rewrite-project-details', data, {
      timeout: 120000 // 2 minutes for AI processing
    });
    return response.data;
  }

  async createPortfolioFromText(data: { textDescription: string }) {
    const response = await this.api.post('/ai/create-portfolio-from-text', data, {
      timeout: 200000 // 3.5 minutes for AI processing (reasoner model is slower)
    });
    return response.data;
  }

  async testAIConnection() {
    const response = await this.api.get('/ai/test-connection', {
      timeout: 60000 // 1 minute for connection test
    });
    return response.data;
  }

  async getAIStatus() {
    const response = await this.api.get('/ai/status');
    return response.data;
  }

  // Experience methods
  async getExperiences(publishedOnly = false) {
    const isCMSAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/cms');
    const key = `api:experiences:${publishedOnly ? 'pub' : 'all'}`;
    return fetchWithCMSCache(
      key,
      async () => {
        const params = publishedOnly ? { published: 'true' } : {};
        const response = await this.api.get('/experiences', { params });
        return response.data;
      },
      { forceRefresh: isCMSAdmin },
    );
  }

  async getExperience(id: string) {
    const response = await this.api.get(`/experiences/${id}`);
    return response.data;
  }

  async createExperience(data: {
    title: string;
    status: string;
    companyName: string;
    duration: string;
    description: string;
    logoURL?: string;
    logoCloudinaryId?: string;
    order?: number;
    isPublished?: boolean;
  }) {
    const response = await this.api.post('/experiences', data);
    invalidateCMSCache('api:experiences');
    invalidateCMSCache('experiences');
    return response.data;
  }

  async updateExperience(id: string, data: {
    title?: string;
    status?: string;
    companyName?: string;
    duration?: string;
    description?: string;
    logoURL?: string;
    logoCloudinaryId?: string;
    order?: number;
    isPublished?: boolean;
  }) {
    const response = await this.api.put(`/experiences/${id}`, data);
    invalidateCMSCache('api:experiences');
    invalidateCMSCache('experiences');
    return response.data;
  }

  async deleteExperience(id: string) {
    const response = await this.api.delete(`/experiences/${id}`);
    invalidateCMSCache('api:experiences');
    invalidateCMSCache('experiences');
    return response.data;
  }

  async getExperienceStats() {
    const response = await this.api.get('/experiences/stats/overview');
    return response.data;
  }

  async uploadExperienceLogo(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await this.api.post('/upload/experience', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Blog methods
  async uploadBlogImage(file: File): Promise<{ imageURL: string; imageCloudinaryId: string }> {
    const result = await this.uploadDirectFileToCloudinary(file, 'blogs');
    return {
      imageURL: result.url,
      imageCloudinaryId: result.cloudinaryId
    };
  }

  async getBlogs(params?: { published?: boolean; category?: string; tag?: string; search?: string }) {
    const queryParams: Record<string, string> = {};
    if (params?.published) queryParams.published = 'true';
    if (params?.category) queryParams.category = params.category;
    if (params?.tag) queryParams.tag = params.tag;
    if (params?.search) queryParams.search = params.search;

    const response = await this.api.get('/blog', { params: queryParams });
    return response.data;
  }

  async getBlog(id: string) {
    const response = await this.api.get(`/blog/${id}`);
    return response.data;
  }

  async createBlog(data: any) {
    const response = await this.api.post('/blog', data);
    return response.data;
  }

  async updateBlog(id: string, data: any) {
    const response = await this.api.put(`/blog/${id}`, data);
    return response.data;
  }

  async deleteBlog(id: string) {
    const response = await this.api.delete(`/blog/${id}`);
    return response.data;
  }

  // Work process methods
  async getWorkProcesses(publishedOnly = false) {
    const params = publishedOnly ? { published: 'true' } : {};
    const response = await this.api.get('/work-process', { params });
    return response.data;
  }

  async getWorkProcess(id: string) {
    const response = await this.api.get(`/work-process/${id}`);
    return response.data;
  }

  async createWorkProcess(data: {
    title: string;
    description: string;
    order?: number;
    isPublished?: boolean;
  }) {
    const response = await this.api.post('/work-process', data);
    return response.data;
  }

  async updateWorkProcess(
    id: string,
    data: {
      title?: string;
      description?: string;
      order?: number;
      isPublished?: boolean;
    }
  ) {
    const response = await this.api.put(`/work-process/${id}`, data);
    return response.data;
  }

  async deleteWorkProcess(id: string) {
    const response = await this.api.delete(`/work-process/${id}`);
    return response.data;
  }

  async seedWorkProcesses(force = false) {
    const params = force ? { force: 'true' } : {};
    const response = await this.api.post('/work-process/seed', { force }, { params });
    return response.data;
  }

  // Social links methods
  async getSocialLinks(publishedOnly = false) {
    const params = publishedOnly ? { published: 'true' } : {};
    const response = await this.api.get('/social-links', { params });
    return response.data;
  }

  async getSocialLink(id: string) {
    const response = await this.api.get(`/social-links/${id}`);
    return response.data;
  }

  async createSocialLink(data: {
    name: string;
    handle?: string;
    url: string;
    actionLabel?: string;
    icon?: string;
    order?: number;
    isPublished?: boolean;
  }) {
    const response = await this.api.post('/social-links', data);
    return response.data;
  }

  async updateSocialLink(
    id: string,
    data: {
      name?: string;
      handle?: string;
      url?: string;
      actionLabel?: string;
      icon?: string;
      order?: number;
      isPublished?: boolean;
    }
  ) {
    const response = await this.api.put(`/social-links/${id}`, data);
    return response.data;
  }

  async deleteSocialLink(id: string) {
    const response = await this.api.delete(`/social-links/${id}`);
    return response.data;
  }

  async seedSocialLinks(force = false) {
    const params = force ? { force: 'true' } : {};
    const response = await this.api.post('/social-links/seed', { force }, { params });
    return response.data;
  }

  // Health check
  async healthCheck() {
    const response = await this.api.get('/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
