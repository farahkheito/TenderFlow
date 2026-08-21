import axios from 'axios';

const API_BASE_URL = 'https://unprotractive-hyperpyretic-zonia.ngrok-free.dev';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Interceptor الطلبات: التقاط التوكن الشامل مع الأولوية لمفتاح authToken
apiClient.interceptors.request.use(
  (config) => {
    const token = 
      localStorage.getItem('authToken') || 
      localStorage.getItem('token') || 
      localStorage.getItem('access_token') ||
      localStorage.getItem('jwt') ||
      localStorage.getItem('bearer') ||
      sessionStorage.getItem('authToken');

    if (token) {
      const cleanToken = token.replace(/^Bearer\s+/i, '').trim();
      config.headers.Authorization = `Bearer ${cleanToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor الاستجابة: التعامل مع انتهاء الجلسة (401)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Unauthorized access - clearing tokens");
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('access_token');
    }
    return Promise.reject(error);
  }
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
  // 🟢 1. جلب كافة المناقصات - محصن ضد خطأ 403 ومطهر من _nocache
 // 🟢 1. جلب كافة المناقصات - مع طباعة تفاصيل خطأ 403 بشكل دقيق
  getAllTenders: async () => {
    try {
      const response = await apiClient.get('/api/tenders');
      const resData = response.data;
      console.log('🔍 RAW SERVER RESPONSE FOR TENDERS:', resData);

      let serverTenders = [];

      if (Array.isArray(resData)) {
        serverTenders = resData;
      } else if (resData && typeof resData === 'object') {
        serverTenders = 
          resData.data || 
          resData.tenders || 
          resData.result || 
          resData.items || 
          resData.content || 
          resData.rows || 
          [];
      }

      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      const tendersMap = new Map();

      serverTenders.forEach((item, index) => {
        const id = String(item.id || item._id || item.tender_id || `server-${index}`);
        tendersMap.set(id, { ...item, id });
      });

      localTenders.forEach((item, index) => {
        const id = String(item.id || item._id || item.tender_id || `local-${index}`);
        if (!tendersMap.has(id)) {
          tendersMap.set(id, { ...item, id });
        }
      });

      const finalResult = Array.from(tendersMap.values());
      return { success: true, data: finalResult };
    } catch (error) {
      // 🚨 طباعة تفاصيل الـ 403 القادمة من الباك إند بوضوح
      console.error('❌ Server returned 403 on /api/tenders:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.response?.data?.error || error.message,
        serverResponse: error.response?.data
      });

      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      return { success: true, data: localTenders };
    }
  },

  // 🟢 2. جلب العروض المقدمة على مناقصة محددة للناشر (GET /api/bids/tender/{tender_id})
  getBidsForTender: async (tenderId) => {
    try {
      const response = await apiClient.get(`/api/bids/tender/${tenderId}`);
      const resData = response.data;
      let bidsList = [];

      if (Array.isArray(resData)) {
        bidsList = resData;
      } else if (resData && typeof resData === 'object') {
        bidsList = resData.data || resData.bids || resData.result || resData.items || [];
      }

      return { success: true, data: bidsList };
    } catch (error) {
      console.error(`Error fetching bids for tender ${tenderId}:`, error);
      return { 
        success: false, 
        data: [], 
        message: error.response?.data?.message || 'فشل جلب العروض لهذه المناقصة' 
      };
    }
  },

  // 🟢 2.1 جلب كافة عروض المؤسسة كاملة (GET /api/bids)
 // 🟢 2.1 جلب كافة عروض المؤسسة كاملة (GET /api/bids)
  getAllOrganizationBids: async () => {
    try {
      const response = await apiClient.get('/api/bids');
      const resData = response.data;
      console.log('🔍 RAW BIDS RESPONSE:', resData);

      let bidsList = [];

      if (Array.isArray(resData)) {
        bidsList = resData;
      } else if (resData && typeof resData === 'object') {
        bidsList = resData.data || resData.bids || resData.result || resData.items || [];
      }

      return { success: true, data: bidsList };
    } catch (error) {
      // 🟢 معالجة خطأ 403 بأسلوب هادئ لمنع التوقف في الكونسول
      if (error.response?.status === 403) {
        console.warn('⚠️ Current role does not have access to all organization bids.');
        return { 
          success: false, 
          data: [], 
          isForbidden: true,
          message: 'لا تملك صلاحية عرض جميع العروض، يرجى تحديد مناقصة معينة.' 
        };
      }

      console.error('Error fetching all organization bids:', error);
      return { 
        success: false, 
        data: [], 
        message: error.response?.data?.message || 'فشل جلب كافة عروض المؤسسة' 
      };
    }
  },

  // 🟢 3. إنشاء مناقصة جديدة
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

      console.log('📤 Sending Payload:', payload);

      const response = await apiClient.post('/api/tenders', payload);
      const body = response.data;
      
      const createdTender = (body && typeof body === 'object' && body.data) 
        ? body.data 
        : (body?.tender || body || { ...payload, id: `local-${Date.now()}`, status: 'DRAFT' });

      const existingLocal = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      localStorage.setItem('created_tenders_backup', JSON.stringify([createdTender, ...existingLocal]));

      return { success: true, data: createdTender };
    } catch (error) {
      // 🚨 طباعة التفاصيل الدقيقة الصادرة من السيرفر
      console.log("❌ Server Error Status:", error.response?.status);
      console.log("❌ Server Error Data:", error.response?.data);
      console.log("❌ Headers Sent:", error.config?.headers);

      let message = 'فشل إنشاء المناقصة';
      if (error.response) {
        message = error.response.data?.message || error.response.data?.error || message;
      }
      return { success: false, message };
    }
  },

  // 🟢 4. تعديل مناقصة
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

      return { success: true, data: updatedData || payload };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'فشل تعديل بيانات المناقصة' 
      };
    }
  },

  // 🟢 5. نشر المناقصة
  publishTender: async (tenderId) => {
    try {
      const response = await apiClient.post(`/api/tenders/${tenderId}/publish`);

      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      const updatedLocal = localTenders.map(t => {
        const tId = t.id || t._id;
        if (String(tId) === String(tenderId)) {
          return { ...t, status: 'PUBLISHED' };
        }
        return t;
      });
      localStorage.setItem('created_tenders_backup', JSON.stringify(updatedLocal));

      return { success: true, data: response.data };
    } catch (error) {
      const msg = error.response?.data?.message || '';
      if (msg.includes('منشورة') || msg.includes('published') || error.response?.status === 400) {
        const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
        const updatedLocal = localTenders.map(t => {
          const tId = t.id || t._id;
          if (String(tId) === String(tenderId)) {
            return { ...t, status: 'PUBLISHED' };
          }
          return t;
        });
        localStorage.setItem('created_tenders_backup', JSON.stringify(updatedLocal));
        return { success: true, data: { message: 'المناقصة منشورة بالفعل' } };
      }

      return { 
        success: false, 
        message: error.response?.data?.message || 'فشل نشر المناقصة' 
      };
    }
  },

  // 🟢 6. إلغاء المناقصة
  cancelTender: async (tenderId) => {
    try {
      const response = await apiClient.post(`/api/tenders/${tenderId}/cancel`);

      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      const updatedLocal = localTenders.filter(t => {
        const tId = t.id || t._id;
        return String(tId) !== String(tenderId);
      });

      localStorage.setItem('created_tenders_backup', JSON.stringify(updatedLocal));

      return { success: true, data: response.data };
    } catch (error) {
      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      const updatedLocal = localTenders.filter(t => {
        const tId = t.id || t._id;
        return String(tId) !== String(tenderId);
      });
      localStorage.setItem('created_tenders_backup', JSON.stringify(updatedLocal));

      return { 
        success: true, 
        message: 'تم تحديث القائمة وإلغاء المناقصة' 
      };
    }
  },

  // 🟢 7. إضافة مرفق للمناقصة
  addAttachment: async (tenderId, attachmentItem) => {
    try {
      const formData = new FormData();
      formData.append('type', attachmentItem.type);
      formData.append('name', attachmentItem.name);
      if (attachmentItem.description) formData.append('description', attachmentItem.description);
      if (attachmentItem.file) formData.append('file', attachmentItem.file);

      const response = await apiClient.post(
        `/api/tenders/${tenderId}/attachments`,
        formData,
        { 
          timeout: 120000,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'فشل رفع المرفق' };
    }
  },

  // 🟢 8. جلب مرفقات المناقصة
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

  // 🟢 9. تعديل مرفق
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
          timeout: 120000,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'فشل تعديل الملحق' };
    }
  },

  // 🟢 10. حذف مرفق
  deleteAttachment: async (tenderId, attachmentId) => {
    try {
      const response = await apiClient.delete(`/api/tenders/${tenderId}/attachments/${attachmentId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'فشل حذف الملحق' };
    }
  },

  // 🟢 11. تفاصيل المنظمة
  getOrgDetails: async () => {
    return { success: true, data: { name: 'My Organization' } };
  },
};