const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const SESSION_COOKIE_NAME = 'quizrush_session';
const BOOT_COOKIE_NAME = 'quizrush_boot';

export interface ModerationErrorPayload {
  blocked: boolean;
  reasons: string[];
  flaggedFiles: string[];
  banned: boolean;
  banDurationLabel?: '1 Bulan' | '1 Tahun' | 'Permanen';
  bannedUntil?: string | null;
  totalWarnings: number;
  warningsInStage: number;
  stageLimit: number;
  banStage: number;
  message: string;
}

export class ApiRequestError extends Error {
  status: number;
  code?: string;
  moderation?: ModerationErrorPayload;

  constructor(
    message: string,
    status: number,
    code?: string,
    moderation?: ModerationErrorPayload,
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.moderation = moderation;
  }
}

export function isModerationError(error: unknown): error is ApiRequestError & {
  moderation: ModerationErrorPayload;
} {
  return error instanceof ApiRequestError && Boolean(error.moderation);
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      // Hapus token lama di localStorage agar sesi tidak terbawa lintas restart browser/server
      localStorage.removeItem('access_token');
      this.token = sessionStorage.getItem('access_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      sessionStorage.setItem('access_token', token);
      const bootId = readCookie(BOOT_COOKIE_NAME) || 'active';
      // Session cookie (tanpa Max-Age/Expires): otomatis terhapus saat browser ditutup
      document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(bootId)}; path=/; SameSite=Lax`;
      window.dispatchEvent(new Event('quizrush:auth-change'));
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      sessionStorage.removeItem('access_token');
      document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
      window.dispatchEvent(new Event('quizrush:auth-change'));
    }
  }

  hasToken(): boolean {
    return Boolean(this.getToken());
  }

  private getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = sessionStorage.getItem('access_token');
    }
    return this.token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const isFormData =
      typeof FormData !== 'undefined' && options.body instanceof FormData;

    const headers: Record<string, string> = {
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const method = (options.method || 'GET').toUpperCase();
    const maxAttempts = method === 'GET' ? 2 : 1;
    let response: Response | null = null;
    let lastNetworkError: unknown = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        response = await fetch(`${API_URL}${endpoint}`, {
          ...options,
          headers,
        });
        lastNetworkError = null;
        break;
      } catch (err) {
        lastNetworkError = err;
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 450));
        }
      }
    }

    if (!response) {
      throw new ApiRequestError(
        `Tidak dapat terhubung ke server backend (${API_URL}). Pastikan server backend sedang berjalan.`,
        0,
        'NETWORK_ERROR',
      );
    }

    if (lastNetworkError) {
      throw new ApiRequestError(
        `Koneksi ke server backend (${API_URL}) terputus.`,
        0,
        'NETWORK_ERROR',
      );
    }

    if (!response.ok) {
      if (response.status === 401 && endpoint !== '/auth/login') {
        this.clearToken();
      }
      const error = await response.json().catch(() => ({}));
      const code = typeof error?.code === 'string' ? error.code : undefined;
      const moderation = error?.moderation as ModerationErrorPayload | undefined;
      if (code === 'ACCOUNT_AUTO_BANNED' || moderation?.banned) {
        this.clearToken();
      }
      const message = Array.isArray(error.message)
        ? error.message.join(', ')
        : error.message || error.error || 'Request failed';
      throw new ApiRequestError(message, response.status, code, moderation);
    }

    return response.json();
  }

  // ============================================
  // AUTH ENDPOINTS
  // ============================================

  async login(identifier: string, password: string) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async signup(userData: Record<string, unknown>) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser() {
    if (!this.getToken()) {
      return null;
    }
    return this.request('/auth/me');
  }

  async getDevelopers() {
    return this.request('/auth/developers');
  }

  async updateProfile(
    name: string,
    schoolLevel: string,
    avatarUrl?: string | null,
  ) {
    const payload: Record<string, unknown> = { name, schoolLevel };
    if (avatarUrl !== undefined) {
      payload.avatarUrl = avatarUrl;
    }
    const data = await this.request('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (data?.access_token) {
      this.setToken(data.access_token);
    }
    return data;
  }

  async updateAvatar(avatarUrl: string | null) {
    return this.request('/auth/avatar', {
      method: 'PATCH',
      body: JSON.stringify({ avatarUrl }),
    });
  }

  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.request('/auth/avatar/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async forgotPassword(identifier: string) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  }

  async resetPassword(token: string, newPassword: string) {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }

  async logout() {
    this.clearToken();
  }

  // ============================================
  // QUIZ ENDPOINTS
  // ============================================

  async getQuizzes(params?: Record<string, string>) {
    const query = params ? new URLSearchParams(params).toString() : '';
    return this.request(query ? `/quizzes?${query}` : '/quizzes');
  }

  async getQuizByCode(code: string) {
    return this.request(`/quizzes/code/${encodeURIComponent(code)}`);
  }

  async getQuizById(id: string) {
    return this.request(`/quizzes/${encodeURIComponent(id)}`);
  }

  async createQuiz(quizData: Record<string, unknown>) {
    return this.request('/quizzes', {
      method: 'POST',
      body: JSON.stringify(quizData),
    });
  }

  async updateQuiz(id: string, quizData: Record<string, unknown>) {
    return this.request(`/quizzes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(quizData),
    });
  }

  async deleteQuiz(id: string) {
    return this.request(`/quizzes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  async exportQuiz(idOrCode: string) {
    return this.request(`/quizzes/${encodeURIComponent(idOrCode)}/export`);
  }

  async importQuizQuestions(
    id: string,
    questions: Record<string, unknown>[],
    replace = false,
  ) {
    return this.request(`/quizzes/${encodeURIComponent(id)}/import`, {
      method: 'POST',
      body: JSON.stringify({ questions, replace }),
    });
  }

  async uploadQuizQuestionImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.request('/quizzes/question-image/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async uploadQuizBanner(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.request('/quizzes/banner/upload', {
      method: 'POST',
      body: formData,
    });
  }

  // ============================================
  // CLASS ENDPOINTS
  // ============================================

  async getClasses() {
    return this.request('/classes');
  }

  async getClassById(id: string) {
    return this.request(`/classes/${encodeURIComponent(id)}`);
  }

  async createClass(classData: Record<string, unknown>) {
    return this.request('/classes', {
      method: 'POST',
      body: JSON.stringify(classData),
    });
  }

  async joinClass(code: string) {
    return this.request('/classes/join', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  async createClassContent(classId: string, formData: FormData) {
    return this.request(`/classes/${encodeURIComponent(classId)}/contents`, {
      method: 'POST',
      body: formData,
    });
  }

  async updateClassContent(
    classId: string,
    contentId: string,
    payload: Record<string, unknown>,
  ) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  }

  async deleteClassContent(classId: string, contentId: string) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}`,
      {
        method: 'DELETE',
      },
    );
  }

  async submitAssignment(classId: string, contentId: string, formData: FormData) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}/submit`,
      {
        method: 'POST',
        body: formData,
      },
    );
  }

  async unsubmitAssignment(classId: string, contentId: string) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}/unsubmit`,
      {
        method: 'POST',
      },
    );
  }

  async submitQuizUlangan(
    classId: string,
    contentId: string,
    payload: Record<string, unknown>,
  ) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}/submit-quiz`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  }

  async gradeSubmission(
    classId: string,
    contentId: string,
    payload: Record<string, unknown>,
  ) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}/grade`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  }

  async addPrivateComment(
    classId: string,
    contentId: string,
    studentUsername: string,
    message: string,
  ) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}/private-comment`,
      {
        method: 'POST',
        body: JSON.stringify({ studentUsername, message }),
      },
    );
  }

  async addClassComment(classId: string, contentId: string, message: string) {
    return this.request(
      `/classes/${encodeURIComponent(classId)}/contents/${encodeURIComponent(contentId)}/comments`,
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      },
    );
  }

  // ============================================
  // ACHIEVEMENT ENDPOINTS
  // ============================================

  async getAchievements(username: string) {
    return this.request(`/achievements/${encodeURIComponent(username)}`);
  }

  async claimDailyReward(username: string) {
    return this.request(`/achievements/${encodeURIComponent(username)}/daily-claim`, {
      method: 'POST',
    });
  }

  async trackAchievementEvent(
    event: 'quiz_created' | 'game_joined' | 'daily_claimed' | 'material_read' | 'visit',
    refId?: string,
  ) {
    return this.request('/achievements/track', {
      method: 'POST',
      body: JSON.stringify({ event, refId }),
    });
  }

  async claimChallenge(challengeId: string, xpReward = 0, coinReward = 0) {
    return this.request('/achievements/claim-challenge', {
      method: 'POST',
      body: JSON.stringify({ challengeId, xpReward, coinReward }),
    });
  }

  async redeemAchievementItem(itemId: string, itemName: string, cost: number) {
    return this.request('/achievements/redeem', {
      method: 'POST',
      body: JSON.stringify({ itemId, itemName, cost }),
    });
  }

  // ============================================
  // PROGRESS ENDPOINTS
  // ============================================

  async recordProgress(progressData: Record<string, unknown>) {
    return this.request('/progress', {
      method: 'POST',
      body: JSON.stringify(progressData),
    });
  }

  async getProgressHistory(username: string, level = 'ALL') {
    return this.request(
      `/progress/${encodeURIComponent(username)}?level=${encodeURIComponent(level)}`,
    );
  }

  async getQuizLatihanLeaderboard(quizIdOrCode: string) {
    return this.request(
      `/progress/leaderboard/${encodeURIComponent(quizIdOrCode)}`,
    );
  }

  // ============================================
  // SHOP ENDPOINTS
  // ============================================

  async getShopData() {
    return this.request('/shop');
  }

  async getShopItems() {
    return this.request('/shop/items');
  }

  async purchaseItem(itemId: string, quantity = 1) {
    return this.request('/shop/purchase', {
      method: 'POST',
      body: JSON.stringify({ itemId, quantity }),
    });
  }

  async useShopItem(itemId: string) {
    return this.request('/shop/use', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    });
  }

  async claimDailyCoins() {
    return this.request('/shop/daily-claim', {
      method: 'POST',
    });
  }

  // ============================================
  // DAILY CHALLENGE ENDPOINTS
  // ============================================

  async getDailyChallenge() {
    return this.request('/daily-challenge/today');
  }

  async submitDailyChallenge(
    answers: Array<{ questionId: string; selectedIndex: number }>,
  ) {
    return this.request('/daily-challenge/submit', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  }

  // ============================================
  // ADMIN DEVELOPER ENDPOINTS
  // ============================================

  async getAdminOverview() {
    return this.request('/admin/overview');
  }

  async getAdminUsers(search?: string) {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request(`/admin/users${query}`);
  }

  async inspectAdminUser(username: string) {
    return this.request(`/admin/users/${encodeURIComponent(username)}`);
  }

  async toggleAdminUserBan(
    username: string,
    isBanned: boolean,
    banReason?: string,
  ) {
    return this.request(`/admin/users/${encodeURIComponent(username)}/ban`, {
      method: 'PATCH',
      body: JSON.stringify({ isBanned, banReason }),
    });
  }

  async deleteAdminUser(username: string) {
    return this.request(`/admin/users/${encodeURIComponent(username)}`, {
      method: 'DELETE',
    });
  }

  async getAdminQuizzes(search?: string, mode?: string) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (mode && mode !== 'ALL') params.set('mode', mode);
    const qs = params.toString();
    return this.request(qs ? `/admin/quizzes?${qs}` : '/admin/quizzes');
  }

  async deleteAdminQuiz(id: string) {
    return this.request(`/admin/quizzes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  async getAdminClasses() {
    return this.request('/admin/classes');
  }

  async deleteAdminClass(id: string) {
    return this.request(`/admin/classes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  async resetWebsite(confirmationText: string) {
    return this.request('/admin/reset-website', {
      method: 'POST',
      body: JSON.stringify({ confirmationText }),
    });
  }
}

export const apiClient = new ApiClient();
