const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('access_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
    }
  }

  private getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('access_token');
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

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      const message = Array.isArray(error.message)
        ? error.message.join(', ')
        : error.message || error.error || 'Request failed';
      throw new Error(message);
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
    return this.request('/auth/me');
  }

  async updateProfile(name: string, schoolLevel: string) {
    return this.request('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify({ name, schoolLevel }),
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

  async claimDailyCoins() {
    return this.request('/shop/daily-claim', {
      method: 'POST',
    });
  }
}

export const apiClient = new ApiClient();
