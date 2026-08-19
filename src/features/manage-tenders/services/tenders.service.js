import axios from 'axios';

const API_BASE_URL = 'https://unprotractive-hyperpyretic-zonia.ngrok-free.dev';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // مهلة 15 ثانية للطلبات العادية
  headers: {
    'Accept': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Interceptor لإضافة التوكن تلقائياً لكل الطلبات
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const TENDER_TYPES = ['PUBLIC', 'LIMITED', 'DIRECT'];
export const TENDER_CATEGORIES = [
  'CONSTRUCTION',
  'ENGINEERING',
  'IT',
  'SUPPLY',
  'SERVICES',
  'MAINTENANCE',
  'CONSULTING',
  'ENERGY',
  'TRANSPORTATION',
  'MEDICAL',
  'OTHER',
];
export const CURRENCIES = ['SYP', 'USD', 'EUR'];

export const tendersService = {
  // 🚀 إنشاء مناقصة جديدة
  createTender: async (tenderData) => {
    try {
      const payload = {
        title: tenderData.title,
        description: tenderData.description,
        type: tenderData.type,
        category: tenderData.category,
        submission_start: tenderData.submission_start,
        submission_deadline: tenderData.submission_deadline,
        estimated_value: Number(tenderData.estimated_value) || 0,
        currency: tenderData.currency,
        execution_location: tenderData.execution_location,
      };

      const response = await apiClient.post('/api/tenders', payload);
      const body = response.data;
      const serverData = (body && typeof body === 'object' && body.data) ? body.data : body;

      const tender = (serverData && typeof serverData === 'object' && !Array.isArray(serverData))
        ? serverData
        : { ...payload, id: Date.now(), status: 'DRAFT' };

      return { success: true, data: tender };
    } catch (error) {
      let message = 'Failed to create tender.';
      if (error.response) {
        message = error.response.data?.message || error.response.data?.error || message;
      }
      return { success: false, message };
    }
  },

  // 🚀 جلب جميع المناقصات
  getAllTenders: async () => {
    try {
      const response = await apiClient.get('/api/tenders');
      const raw = response.data;

      let tenders = [];
      if (Array.isArray(raw)) {
        tenders = raw;
      } else if (raw && typeof raw === 'object') {
        const inner = raw.data || raw.tenders || raw.content || raw.items || raw.results || raw.payload || [];
        if (Array.isArray(inner)) {
          tenders = inner;
        } else if (inner && typeof inner === 'object') {
          const nested = inner.data || inner.tenders || inner.content || inner.items || [];
          tenders = Array.isArray(nested) ? nested : [];
        }
      }

      return { success: true, data: tenders };
    } catch (error) {
      return { success: false, message: 'Failed to fetch tenders.' };
    }
  },

  // 🚀 تعديل معلومة أو أكثر لمناقصة بحالة مسودة (PUT /api/tenders/{tender_id})
  updateTender: async (tenderId, tenderData) => {
    try {
      const payload = {
        title: tenderData.title,
        description: tenderData.description,
        type: tenderData.type,
        category: tenderData.category,
        submission_start: tenderData.submission_start,
        submission_deadline: tenderData.submission_deadline,
        estimated_value: Number(tenderData.estimated_value) || 0,
        currency: tenderData.currency,
        execution_location: tenderData.execution_location,
      };

      const response = await apiClient.put(`/api/tenders/${tenderId}`, payload);
      const body = response.data;
      const updatedData = (body && typeof body === 'object' && body.data) ? body.data : body;

      return {
        success: true,
        data: updatedData,
      };
    } catch (error) {
      console.error('Error in updateTender:', error.response?.data || error);
      let message = 'فشل تعديل بيانات المناقصة';

      if (error.response) {
        const status = error.response.status;
        const serverMessage = error.response.data?.message || error.response.data?.error;

        if (status === 401) {
          message = 'جلسة العمل انتهت، يرجى إعادة تسجيل الدخول.';
        } else if (status === 403) {
          message = 'غير مصرح لك بتعديل المناقصة (تتطلب صلاحية ناشر PUBLISHER).';
        } else if (status === 400) {
          message = serverMessage || 'بيانات التعديل غير صالحة.';
        } else {
          message = serverMessage || message;
        }
      }

      return {
        success: false,
        message,
      };
    }
  },

  // 🚀 إضافة مرفق لمناقصة (تم رفع الـ timeout إلى 120 ثانية)
  addAttachment: async (tenderId, attachmentItem) => {
    try {
      const formData = new FormData();
      formData.append('type', attachmentItem.type);
      formData.append('name', attachmentItem.name);
      if (attachmentItem.description) {
        formData.append('description', attachmentItem.description);
      }
      if (attachmentItem.file) {
        formData.append('file', attachmentItem.file);
      }

      const response = await apiClient.post(
        `/api/tenders/${tenderId}/attachments`,
        formData,
        {
          timeout: 120000, // 2 دقيقة خاصة بطلب رفع الملفات
        }
      );

      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error in addAttachment:', error.response?.data || error);
      
      let message = 'فشل رفع المرفق';
      if (error.code === 'ECONNABORTED') {
        message = 'استغرق رفع الملف وقتاً طويلاً. يرجى التأكد من سرعة الإنترنيت أو اختيار ملف بأصغر حجم.';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      }

      return { success: false, message };
    }
  },

  // 🚀 جلب مرفقات مناقصة
  getAttachments: async (tenderId) => {
    try {
      const response = await apiClient.get(`/api/tenders/${tenderId}/attachments`);
      const body = response.data;
      const data = (body && typeof body === 'object' && body.data) ? body.data : body;
      return { success: true, data: Array.isArray(data) ? data : [] };
    } catch (error) {
      return { success: false, message: 'فشل إحضار المرفقات' };
    }
  },

  // 🚀 تعديل ملحق مناقصة (تم رفع الـ timeout إلى 120 ثانية)
  updateAttachment: async (tenderId, attachmentId, updateData) => {
    try {
      const formData = new FormData();
      if (updateData.type) formData.append('type', updateData.type);
      if (updateData.name) formData.append('name', updateData.name);
      if (updateData.description) formData.append('description', updateData.description);
      if (updateData.file) formData.append('file', updateData.file);

      const response = await apiClient.put(
        `/api/tenders/${tenderId}/attachments/${attachmentId}`,
        formData,
        {
          timeout: 120000, // 2 دقيقة
        }
      );

      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error in updateAttachment:', error.response?.data || error);
      
      let message = 'فشل تعديل الملحق';
      if (error.code === 'ECONNABORTED') {
        message = 'استغرق التعديل وقتاً طويلاً. يرجى إعادة المحاولة.';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      }

      return { success: false, message };
    }
  },

  // 🚀 حذف ملحق مناقصة
  deleteAttachment: async (tenderId, attachmentId) => {
    try {
      const response = await apiClient.delete(`/api/tenders/${tenderId}/attachments/${attachmentId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'فشل حذف الملحق' 
      };
    }
  },

  // 🚀 بيانات المؤسسة المحلية
  getOrgDetails: async () => {
    return {
      success: true,
      data: { name: 'My Organization' },
    };
  },
};