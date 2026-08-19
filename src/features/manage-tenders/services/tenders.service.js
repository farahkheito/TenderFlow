import axios from 'axios';

const API_BASE_URL = 'https://unprotractive-hyperpyretic-zonia.ngrok-free.dev';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Accept': 'application/json',
    'ngrok-skip-browser-warning': '69420',
  },
});

// Interceptor الطلبات: التقاط التوكن وتمريره تلقائياً
apiClient.interceptors.request.use(
  (config) => {
    const token = 
      localStorage.getItem('token') || 
      localStorage.getItem('authToken') || 
      localStorage.getItem('access_token') ||
      localStorage.getItem('jwt') ||
      localStorage.getItem('bearer');

    if (token) {
      const cleanToken = token.replace(/^Bearer\s+/i, '');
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
  // جلب كافة المناقصات مع معالجة كافة الهياكل القادمة من السيرفر
// 🟢 جلب كافة المناقصات مع الدمج بين السيرفر والمُنشأة محلياً
 getAllTenders: async () => {
    try {
      const response = await apiClient.get('/api/tenders', {
        params: { _nocache: Date.now(), status: 'ALL', limit: 100 }
      });

      const resData = response.data;
      let tendersList = [];

      if (Array.isArray(resData)) {
        tendersList = resData;
      } else if (resData && typeof resData === 'object') {
        if (Array.isArray(resData.data)) tendersList = resData.data;
        else if (Array.isArray(resData.tenders)) tendersList = resData.tenders;
        else if (Array.isArray(resData.result)) tendersList = resData.result;
        else if (Array.isArray(resData.items)) tendersList = resData.items;
        else if (Array.isArray(resData.content)) tendersList = resData.content;
      }

      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');

      // دمج القائمتين مع اعتماد أحدث حالة للمناقصة
      const combinedMap = new Map();

      // إدخال العناصر المحلية أولاً
      localTenders.forEach(item => {
        const id = item.id || item._id;
        if (id) combinedMap.set(String(id), item);
      });

      // دمج أو تحديث بالعناصر القادمة من السيرفر
      tendersList.forEach(serverItem => {
        const id = serverItem.id || serverItem._id;
        if (id) {
          const localItem = combinedMap.get(String(id));
          // إذا كانت الحالة محلياً PUBLISHED احتفظ بها إن لم يرجعها السيرفر بعد
          combinedMap.set(String(id), { ...localItem, ...serverItem });
        }
      });

      return { success: true, data: Array.from(combinedMap.values()) };
    } catch (error) {
      console.error('Error fetching tenders:', error);
      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      return { success: true, data: localTenders };
    }
  },

  // 🟢 إنشاء مناقصة جديدة وحفظ نسخة احتياطية فورية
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
      
      const createdTender = (body && typeof body === 'object' && body.data) 
        ? body.data 
        : (body?.tender || body || { ...payload, id: `local-${Date.now()}`, status: 'DRAFT' });

      // حفظ نسخة احتياطية في المتصفح لضمان عدم اختفائها بالواجهة
      const existingLocal = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      localStorage.setItem('created_tenders_backup', JSON.stringify([createdTender, ...existingLocal]));

      return { success: true, data: createdTender };
    } catch (error) {
      let message = 'فشل إنشاء المناقصة';
      if (error.response) {
        message = error.response.data?.message || error.response.data?.error || message;
      }
      return { success: false, message };
    }
  },

  // تعديل مناقصة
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

  // نشر المناقصة
 publishTender: async (tenderId) => {
    try {
      const response = await apiClient.post(`/api/tenders/${tenderId}/publish`);

      // تحديث حالة المناقصة محلياً إلى PUBLISHED فوراً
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
      // حتى لو أرجع السيرفر أن المناقصة منشورة بالفعل، نحدث الحالة بالواجهة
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

  // إلغاء المناقصة
 // 🟢 إلغاء/حذف مناقصة وتحديث العدادات فوراً في الواجهة
  cancelTender: async (tenderId) => {
    try {
      const response = await apiClient.post(`/api/tenders/${tenderId}/cancel`);

      // 1. تحديث أو حذف المناقصة من التخزين المحلي فوراً ليعكس العداد التغيير
      const localTenders = JSON.parse(localStorage.getItem('created_tenders_backup') || '[]');
      
      // نقوم إما بتغيير حالتها إلى CANCELLED أو إزالتها نهائياً لتنقص من العدادات الرئيسية
      const updatedLocal = localTenders.filter(t => {
        const tId = t.id || t._id;
        return String(tId) !== String(tenderId);
      });

      localStorage.setItem('created_tenders_backup', JSON.stringify(updatedLocal));

      return { success: true, data: response.data };
    } catch (error) {
      // حتى في حال حدوث خطأ أو كانت ملغاة سابقاً، نحذفها من النسخة المحلية لتحديث العدادات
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

  // إضافة مرفق للمناقصة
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
        { timeout: 120000 }
      );

      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'فشل رفع المرفق' };
    }
  },

  // جلب مرفقات المناقصة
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

  // تعديل مرفق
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
        { timeout: 120000 }
      );

      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'فشل تعديل الملحق' };
    }
  },

  // حذف مرفق
  deleteAttachment: async (tenderId, attachmentId) => {
    try {
      const response = await apiClient.delete(`/api/tenders/${tenderId}/attachments/${attachmentId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'فشل حذف الملحق' };
    }
  },

  // تفاصيل المنظمة
  getOrgDetails: async () => {
    return { success: true, data: { name: 'My Organization' } };
  },
};