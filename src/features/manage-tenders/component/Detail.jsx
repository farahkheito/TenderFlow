import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService, TENDER_TYPES, TENDER_CATEGORIES, CURRENCIES } from '../services/tenders.service';
import styles from './Detail.module.css';

export default function Detail({ tender, onBack, onDataChange }) {
  const { t } = useTranslation();
  const [data, setData] = useState(tender || null);
  const [serverAttachments, setServerAttachments] = useState([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);

  // حالات أزرار النشر والإلغاء والإجراءات
  const [actionLoading, setActionLoading] = useState(false);

  // حالات نافذة تأكيد الإجراءات (Publish / Cancel)
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: null,
    title: '',
    message: '',
  });

  // حالات نافذة تعديل بيانات المناقصة
  const [showTenderEditModal, setShowTenderEditModal] = useState(false);
  const [isSavingTender, setIsSavingTender] = useState(false);
  const [tenderForm, setTenderForm] = useState({
    title: '',
    description: '',
    type: 'PUBLIC',
    category: 'MEDICAL',
    submission_start: '',
    submission_deadline: '',
    estimated_value: '',
    attachment_price: '',
    currency: 'USD',
    execution_location: '',
  });

  // حالات نافذة الملحقات (Modal)
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);
  const [editingAttachment, setEditingAttachment] = useState(null);
  const [attachmentForm, setAttachmentForm] = useState({
    type: 'TECHNICAL_CONDITIONS',
    name: '',
    description: '',
    file: null,
  });
  const [isSavingAttachment, setIsSavingAttachment] = useState(false);

  // 🔹 دالة معالجة آمنة لفك الكائنات وإرجاع النص بسلام لمنع الشاشة البيضاء
  const renderSafeValue = (val, fallback = '-') => {
    if (val === null || val === undefined) return fallback;
    if (typeof val === 'object') {
      return val.org_name || val.name || val.title || val.id || val._id || fallback;
    }
    return String(val);
  };

  // 🔹 استخراج السعر بمرونة + الفحص من LocalStorage لضمان عدم الضياع
  const getAttachmentPrice = useCallback((obj) => {
    if (!obj) return 0;
    const priceFromObj = obj.attachment_price ?? obj.terms_price ?? obj.document_price ?? obj.tender_terms_price ?? obj.price;
    const parsedPrice = Number(priceFromObj) || 0;

    if (parsedPrice > 0) return parsedPrice;

    // إذا كان السيرفر يعيده 0، نبحث عنه في الـ LocalStorage المحفوظ برقم المناقصة
    const tenderId = obj.id || obj._id;
    if (tenderId) {
      const savedPrice = localStorage.getItem(`tender_price_${tenderId}`);
      if (savedPrice) return Number(savedPrice) || 0;
    }

    return 0;
  }, []);

  // 🔹 دالة لحفظ السعر محلياً برقم المناقصة
  const savePriceLocally = (tenderId, price) => {
    if (tenderId && price !== undefined) {
      localStorage.setItem(`tender_price_${tenderId}`, String(price));
    }
  };

  const fetchAttachments = useCallback(async (tenderId) => {
    if (!tenderId) return;
    setLoadingAttachments(true);
    const res = await tendersService.getAttachments(tenderId);
    if (res.success) {
      setServerAttachments(res.data);
    }
    setLoadingAttachments(false);
  }, []);

  const refreshTenderData = useCallback(async (tenderId) => {
    const res = await tendersService.getAllTenders();
    if (res.success) {
      const found = res.data.find((t) => String(t.id || t._id) === String(tenderId));
      if (found) {
        setData(found);
        localStorage.setItem('selectedTender', JSON.stringify(found));
      }
    }
  }, []);

  useEffect(() => {
    let currentTender = tender;
    if (!currentTender) {
      const saved = localStorage.getItem('selectedTender');
      if (saved) {
        try {
          currentTender = JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse tender data:", e);
        }
      }
    }
    setData(currentTender);

    if (currentTender) {
      const id = currentTender.id || currentTender._id;
      fetchAttachments(id);
    }
  }, [tender, fetchAttachments]);

  const handleOpenConfirmModal = (type) => {
    if (type === 'PUBLISH') {
      setConfirmModal({
        isOpen: true,
        type: 'PUBLISH',
        title: 'تأكيد نشر المناقصة',
        message: 'هل أنت متأكد من نشر هذه المناقصة؟ ستصبح متاحة للموردين المتقدمين ولا يمكن إعادتها إلى مسودة.',
      });
    } else if (type === 'CANCEL') {
      setConfirmModal({
        isOpen: true,
        type: 'CANCEL',
        title: 'تأكيد إلغاء المناقصة',
        message: 'هل أنت متأكد من إلغاء هذه المناقصة؟ سيتم تغيير حالتها إلى ملغاة ولا يمكن التراجع عن هذا الإجراء.',
      });
    }
  };

  const handleCloseConfirmModal = () => {
    setConfirmModal({ isOpen: false, type: null, title: '', message: '' });
  };

  const handleExecuteStatusAction = async () => {
    if (!data) return;
    const tenderId = data.id || data._id;
    setActionLoading(true);

    let res;
    if (confirmModal.type === 'PUBLISH') {
      res = await tendersService.publishTender(tenderId);
    } else if (confirmModal.type === 'CANCEL') {
      res = await tendersService.cancelTender(tenderId);
    }

    setActionLoading(false);
    handleCloseConfirmModal();

    if (res && res.success) {
      alert(confirmModal.type === 'PUBLISH' ? "تم نشر المناقصة بنجاح" : "تم إلغاء المناقصة بنجاح");
      refreshTenderData(tenderId);
      if (onDataChange) onDataChange();
    } else {
      alert(res?.message || "فشل تنفيذ الطلب");
    }
  };

  const handleOpenTenderEditModal = () => {
    if (!data) return;
    setTenderForm({
      title: data.title || '',
      description: data.description || '',
      type: data.type || 'PUBLIC',
      category: data.category || 'MEDICAL',
      submission_start: data.submission_start ? data.submission_start.split('T')[0] : '',
      submission_deadline: data.submission_deadline ? data.submission_deadline.split('T')[0] : '',
      estimated_value: data.estimated_value || '',
      attachment_price: getAttachmentPrice(data) || '',
      currency: data.currency || 'USD',
      execution_location: data.execution_location || '',
    });
    setShowTenderEditModal(true);
  };

  const handleSaveTender = async (e) => {
    e.preventDefault();
    const tenderId = data.id || data._id;
    setIsSavingTender(true);

    const priceVal = parseFloat(tenderForm.attachment_price) || 0;

    // حفظ السعر محلياً فوراً لمنع مسحه من استجابة السيرفر
    savePriceLocally(tenderId, priceVal);

    const payload = {
      ...tenderForm,
      attachment_price: priceVal,
      terms_price: priceVal,
      document_price: priceVal,
      tender_terms_price: priceVal,
    };

    const res = await tendersService.updateTender(tenderId, payload);

    if (res.success) {
      alert("تم تعديل بيانات المناقصة بنجاح");

      const updatedLocalData = {
        ...data,
        ...(res.data || {}),
        ...payload,
      };

      setData(updatedLocalData);
      localStorage.setItem('selectedTender', JSON.stringify(updatedLocalData));
      setShowTenderEditModal(false);
      if (onDataChange) onDataChange();
    } else {
      alert(res.message || "فشل تعديل المناقصة");
    }
    setIsSavingTender(false);
  };

  const handleOpenAddAttachmentModal = () => {
    setEditingAttachment(null);
    setAttachmentForm({
      type: 'TECHNICAL_CONDITIONS',
      name: '',
      description: '',
      file: null,
    });
    setShowAttachmentModal(true);
  };

  const handleOpenEditAttachmentModal = (att) => {
    setEditingAttachment(att);
    setAttachmentForm({
      type: att.type || 'TECHNICAL_CONDITIONS',
      name: att.name || '',
      description: att.description || '',
      file: null,
    });
    setShowAttachmentModal(true);
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("هل أنت تأكد من رغبتك في حذف هذا الملحق؟")) return;
    const tenderId = data.id || data._id;
    const res = await tendersService.deleteAttachment(tenderId, attachmentId);
    if (res.success) {
      alert("تم حذف الملحق بنجاح");
      fetchAttachments(tenderId);
    } else {
      alert(res.message || "فشل حذف الملحق");
    }
  };

  const handleSaveAttachment = async (e) => {
    e.preventDefault();
    const tenderId = data.id || data._id;

    if (!editingAttachment && !attachmentForm.file) {
      alert("يرجى اختيار ملف الملحق");
      return;
    }

    setIsSavingAttachment(true);

    try {
      if (editingAttachment) {
        const attId = editingAttachment.id || editingAttachment._id;
        const res = await tendersService.updateAttachment(tenderId, attId, attachmentForm);
        if (res.success) {
          alert("تم تعديل الملحق بنجاح");
          setShowAttachmentModal(false);
          fetchAttachments(tenderId);
        } else {
          alert(res.message || "فشل تعديل الملحق");
        }
      } else {
        const res = await tendersService.addAttachment(tenderId, attachmentForm);
        if (res.success) {
          alert("تمت إضافة الملحق بنجاح");
          setShowAttachmentModal(false);
          fetchAttachments(tenderId);
        } else {
          alert(res.message || "فشل إضافة الملحق");
        }
      }
    } catch {
      alert("حدث خطأ غير متوقع أثناء الحفظ");
    } finally {
      setIsSavingAttachment(false);
    }
  };

  const formatValue = (val) => new Intl.NumberFormat('en-US').format(val || 0);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return String(dateString);
    }
  };

  if (!data) {
    return (
      <div className={styles.container}>
        <button className={styles.backBtn} onClick={onBack}>
          ← {t('create_tender.cancel_return', 'إلغاء والعودة')}
        </button>
        <p className={styles.notFound}>لا تتوفر تفاصيل لهذه المناقصة.</p>
      </div>
    );
  }

  const isDraft = data.status === 'DRAFT' || !data.status;
  const isNotCancelled = data.status !== 'CANCELLED';

  return (
    <div className={styles.container}>
      {/* الهيدر العلوي */}
      <div className={styles.topHeader}>
        <h1 className={styles.mainTitle}>{renderSafeValue(data.title, 'بدون عنوان')}</h1>
      </div>

      {/* المربعين العلوية: معلومات أساسية + المالية والجدول الزمني */}
      <div className={styles.topGrid}>
        {/* مربع المالية والجدول الزمني (يسار) */}
        <div className={styles.card}>
          <h3 className={styles.cardHeader}>المالية والجدول الزمني</h3>
          <div className={styles.cardBody}>
            <div className={styles.row}>
              <span className={styles.valueHighlight}>
                {renderSafeValue(data.currency, 'USD')} {formatValue(data.estimated_value)}
              </span>
              <span className={styles.label}>القيمة التقديرية:</span>
            </div>
            {/* عرض سعر دفاتر الشروط */}
            <div className={styles.row}>
              <span className={styles.valueHighlight}>
                {renderSafeValue(data.currency, 'USD')} {formatValue(getAttachmentPrice(data))}
              </span>
              <span className={styles.label}>سعر دفاتر الشروط:</span>
            </div>
            <div className={styles.row}>
              <span className={styles.value}>{formatDate(data.submission_start)}</span>
              <span className={styles.label}>تاريخ البداية:</span>
            </div>
            <div className={styles.row}>
              <span className={styles.value}>{formatDate(data.submission_deadline)}</span>
              <span className={styles.label}>تاريخ النهاية:</span>
            </div>
          </div>
        </div>

        {/* مربع معلومات أساسية (يمين) */}
        <div className={styles.card}>
          <h3 className={styles.cardHeader}>معلومات اساسية</h3>
          <div className={styles.cardBody}>
            <div className={styles.row}>
              <span className={styles.value}>{renderSafeValue(data.status, 'DRAFT')}</span>
              <span className={styles.label}>الحالة:</span>
            </div>
            <div className={styles.row}>
              <span className={styles.value}>{renderSafeValue(data.type)}</span>
              <span className={styles.label}>النوع:</span>
            </div>
            <div className={styles.row}>
              <span className={styles.value}>{renderSafeValue(data.category)}</span>
              <span className={styles.label}>الفئة:</span>
            </div>
            <div className={styles.row}>
              <span className={styles.value}>{renderSafeValue(data.execution_location)}</span>
              <span className={styles.label}>مكان التنفيذ:</span>
            </div>
            <div className={styles.row}>
              <span className={styles.value}>{renderSafeValue(data.publisher_org_id)}</span>
              <span className={styles.label}>معرف المنظمة:</span>
            </div>
          </div>
        </div>
      </div>

      {/* مربع الوصف التفصيلي */}
      <div className={styles.card}>
        <h3 className={styles.cardHeader}>الوصف التفصيلي</h3>
        <div className={styles.cardBodyCenter}>
          <p className={styles.descriptionBox}>{renderSafeValue(data.description, 'لا يوجد وصف متاح.')}</p>
        </div>
      </div>

      {/* مربع الملحقات والمستندات */}
      <div className={styles.card}>
        <div className={styles.attachmentsHeaderRow}>
          {isDraft && (
            <button className={styles.addBtn} onClick={handleOpenAddAttachmentModal}>
              + إضافة ملحق جديد
            </button>
          )}
          <h3 className={styles.cardHeaderNoBorder}>الملحقات والمستندات</h3>
        </div>

        <div className={styles.cardBody}>
          {loadingAttachments ? (
            <p className={styles.statusText}>جاري تحميل المرفقات...</p>
          ) : serverAttachments.length === 0 ? (
            <p className={styles.statusText}>لا توجد ملحقات مرفوعة لهذه المناقصة.</p>
          ) : (
            serverAttachments.map((att) => (
              <div key={att.id || att._id} className={styles.attachmentBox}>
                {isDraft && (
                  <div className={styles.actionButtons}>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDeleteAttachment(att.id || att._id)}
                    >
                      حذف الملحق
                    </button>
                    <button
                      className={styles.editBtn}
                      onClick={() => handleOpenEditAttachmentModal(att)}
                    >
                      تعديل
                    </button>
                  </div>
                )}
                <div className={styles.attachmentText}>
                  <div className={styles.attachmentName}>{renderSafeValue(att.name, 'ملحق')}</div>
                  <div className={styles.attachmentType}>
                    النوع: <span>{renderSafeValue(att.type)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* قسم الأزرار المجمع أسفل الشاشة */}
      <div className={styles.bottomActionsContainer}>
        {isDraft && (
          <button
            className={styles.publishTenderBtn}
            onClick={() => handleOpenConfirmModal('PUBLISH')}
            disabled={actionLoading}
          >
            🚀 نشر المناقصة
          </button>
        )}

        {isDraft && (
          <button className={styles.editTenderBtn} onClick={handleOpenTenderEditModal}>
            ✏️ تعديل المناقصة
          </button>
        )}

        {isNotCancelled && (
          <button
            className={styles.cancelTenderBtn}
            onClick={() => handleOpenConfirmModal('CANCEL')}
            disabled={actionLoading}
          >
            🚫 إلغاء المناقصة
          </button>
        )}

        <button className={styles.backBtn} onClick={onBack}>
          ← {t('create_tender.cancel_return', 'إلغاء والعودة')}
        </button>
      </div>

      {/* Modal تأكيد الإجراءات */}
      {confirmModal.isOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.confirmModalContent}>
            <h3>{confirmModal.title}</h3>
            <p>{confirmModal.message}</p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={
                  confirmModal.type === 'CANCEL'
                    ? styles.dangerConfirmBtn
                    : styles.saveModalBtn
                }
                onClick={handleExecuteStatusAction}
                disabled={actionLoading}
              >
                {actionLoading ? 'جاري التنفيذ...' : 'تأكيد'}
              </button>
              <button
                type="button"
                className={styles.cancelModalBtn}
                onClick={handleCloseConfirmModal}
                disabled={actionLoading}
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal تعديل المناقصة */}
      {showTenderEditModal && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modalContent} ${styles.modalLarge}`}>
            <h3>تعديل بيانات المناقصة</h3>
            <form onSubmit={handleSaveTender}>
              <div className={styles.formGroup}>
                <label>العنوان:</label>
                <input
                  type="text"
                  value={tenderForm.title}
                  onChange={(e) => setTenderForm({ ...tenderForm, title: e.target.value })}
                  className={styles.modalInput}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>النوع:</label>
                  <select
                    value={tenderForm.type}
                    onChange={(e) => setTenderForm({ ...tenderForm, type: e.target.value })}
                    className={styles.modalInput}
                  >
                    {TENDER_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>الفئة:</label>
                  <select
                    value={tenderForm.category}
                    onChange={(e) => setTenderForm({ ...tenderForm, category: e.target.value })}
                    className={styles.modalInput}
                  >
                    {TENDER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>القيمة التقديرية:</label>
                  <input
                    type="number"
                    value={tenderForm.estimated_value}
                    onChange={(e) => setTenderForm({ ...tenderForm, estimated_value: e.target.value })}
                    className={styles.modalInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>سعر دفاتر الشروط:</label>
                  <input
                    type="number"
                    value={tenderForm.attachment_price}
                    onChange={(e) => setTenderForm({ ...tenderForm, attachment_price: e.target.value })}
                    className={styles.modalInput}
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>العملة:</label>
                  <select
                    value={tenderForm.currency}
                    onChange={(e) => setTenderForm({ ...tenderForm, currency: e.target.value })}
                    className={styles.modalInput}
                  >
                    {CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>{cur}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>مكان التنفيذ:</label>
                  <input
                    type="text"
                    value={tenderForm.execution_location}
                    onChange={(e) => setTenderForm({ ...tenderForm, execution_location: e.target.value })}
                    className={styles.modalInput}
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>تاريخ البداية:</label>
                  <input
                    type="date"
                    value={tenderForm.submission_start}
                    onChange={(e) => setTenderForm({ ...tenderForm, submission_start: e.target.value })}
                    className={styles.modalInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>تاريخ النهاية:</label>
                  <input
                    type="date"
                    value={tenderForm.submission_deadline}
                    onChange={(e) => setTenderForm({ ...tenderForm, submission_deadline: e.target.value })}
                    className={styles.modalInput}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>الوصف:</label>
                <textarea
                  rows="3"
                  value={tenderForm.description}
                  onChange={(e) => setTenderForm({ ...tenderForm, description: e.target.value })}
                  className={styles.modalInput}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelModalBtn}
                  onClick={() => setShowTenderEditModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={styles.saveModalBtn}
                  disabled={isSavingTender}
                >
                  {isSavingTender ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal الملحقات */}
      {showAttachmentModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>{editingAttachment ? 'تعديل ملحق' : 'إضافة ملحق جديد'}</h3>
            <form onSubmit={handleSaveAttachment}>
              <div className={styles.formGroup}>
                <label>نوع الملحق:</label>
                <select
                  value={attachmentForm.type}
                  onChange={(e) => setAttachmentForm({ ...attachmentForm, type: e.target.value })}
                  className={styles.modalInput}
                >
                  <option value="TECHNICAL_CONDITIONS">TECHNICAL_CONDITIONS</option>
                  <option value="FINANCIAL_CONDITIONS">FINANCIAL_CONDITIONS</option>
                  <option value="ADMINISTRATIVE_CONDITIONS">ADMINISTRATIVE_CONDITIONS</option>
                  <option value="QUANTITY_SCHEDULE">QUANTITY_SCHEDULE</option>
                  <option value="OTHER">OTHER</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>اسم الملحق:</label>
                <input
                  type="text"
                  value={attachmentForm.name}
                  onChange={(e) => setAttachmentForm({ ...attachmentForm, name: e.target.value })}
                  placeholder="أدخل اسم الملحق"
                  className={styles.modalInput}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>الوصف (اختياري):</label>
                <input
                  type="text"
                  value={attachmentForm.description}
                  onChange={(e) => setAttachmentForm({ ...attachmentForm, description: e.target.value })}
                  placeholder="أدخل وصف الملحق"
                  className={styles.modalInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label>الملف {editingAttachment && '(اختياري عند التعديل)'}:</label>
                <input
                  type="file"
                  onChange={(e) => setAttachmentForm({ ...attachmentForm, file: e.target.files[0] })}
                  className={styles.modalInput}
                  required={!editingAttachment}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelModalBtn}
                  onClick={() => setShowAttachmentModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={styles.saveModalBtn}
                  disabled={isSavingAttachment}
                >
                  {isSavingAttachment ? 'جاري الحفظ...' : 'حفظ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}