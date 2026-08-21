import React, { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { tendersService, TENDER_TYPES, TENDER_CATEGORIES, CURRENCIES } from "../services/tenders.service";
import styles from "./CreateTender.module.css";

export default function CreateTender({ onAddTender, onCancel }) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PUBLIC",
    category: "CONSTRUCTION",
    submission_start: "",
    submission_deadline: "",
    estimated_value: "",
    currency: "SYP",
    attachment_price: "",
    execution_location: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const formatIsoDate = (dateString, isEndOfDay = false) => {
    if (!dateString) return "";
    const timePart = isEndOfDay ? "23:59:59.000Z" : "08:00:00.000Z";
    return new Date(`${dateString}T${timePart}`).toISOString();
  };

  // دالة لتنظيف النجوم من أي نص مترجم
  const removeStars = (text) => {
    return text ? text.replace(/\*/g, "").trim() : "";
  };

  const handleSubmit = useCallback(
    async () => {
      if (!formData.title.trim()) return alert(t("create_tender.err_title") || "Please enter tender title.");
      if (!formData.description.trim()) return alert(t("create_tender.err_desc") || "Please enter description.");
      if (formData.description.trim().length < 10) return alert(t("create_tender.err_desc_min") || "Description must be at least 10 chars.");
      if (!formData.estimated_value) return alert(t("create_tender.err_value") || "Please enter estimated value.");
      if (!formData.execution_location.trim()) return alert(t("create_tender.err_location") || "Please enter execution location.");
      if (!formData.submission_start) return alert(t("create_tender.err_start_date") || "Please select start date.");
      if (!formData.submission_deadline) return alert(t("create_tender.err_deadline") || "Please select deadline.");

      setIsSubmitting(true);

      const tenderPayload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        category: formData.category,
        submission_start: formatIsoDate(formData.submission_start, false),
        submission_deadline: formatIsoDate(formData.submission_deadline, true),
        estimated_value: parseFloat(formData.estimated_value) || 0,
        currency: formData.currency,
        attachment_price: parseFloat(formData.attachment_price) || 0,
        execution_location: formData.execution_location,
      };

      try {
        const result = await tendersService.createTender(tenderPayload);

        if (result.success && result.data) {
          if (onAddTender) {
            await onAddTender(result.data, []);
          }
          window.location.hash = "#dashboard";
        } else {
          alert(result.message || "Failed to create tender.");
        }
      } catch {
        alert("An unexpected error occurred. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, onAddTender, t]
  );

  return (
    <div className={styles.wrapper} lang={i18n.language} dir={isArabic ? "rtl" : "ltr"}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>{t("create_tender.page_title")}</h2>
          <p>{t("create_tender.page_subtitle")}</p>
        </div>
        <button onClick={onCancel} className={styles.cancelBtnTop}>
          {t("create_tender.cancel_return")}
        </button>
      </div>

      <div className={styles.formContainer}>
        {/* Section 1: Basic Info */}
        <section className={styles.formSection}>
          <h3 className={styles.sectionTitle}>{t("create_tender.sec_basic_info")}</h3>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="title">{removeStars(t("create_tender.lbl_title")) || "عنوان المناقصة"}</label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder={t("create_tender.ph_title")}
                value={formData.title}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="type">{removeStars(t("create_tender.lbl_type")) || "نوع المناقصة"}</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={styles.selectField}
              >
                {TENDER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t(`create_tender.opt_type_${type.toLowerCase()}`, type)}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="category">{removeStars(t("create_tender.lbl_category")) || "الفئة"}</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={styles.selectField}
              >
                {TENDER_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {t(`create_tender.opt_cat_${category.toLowerCase()}`, category)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.fieldGroupFull}>
            <label htmlFor="description">{removeStars(t("create_tender.lbl_description")) || "الوصف الكامل للمناقصة"}</label>
            <textarea
              id="description"
              name="description"
              placeholder={t("create_tender.ph_description")}
              value={formData.description}
              onChange={handleChange}
              rows={3}
              required
              className={styles.textareaField}
            />
          </div>
        </section>

        {/* Section 2: Financial & Schedule */}
        <section className={styles.formSection}>
          <h3 className={styles.sectionTitle}>{t("create_tender.sec_financial_timeline")}</h3>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="estimated_value">{removeStars(t("create_tender.lbl_estimated_value")) || "القيمة التقديرية"}</label>
              <input
                type="number"
                id="estimated_value"
                name="estimated_value"
                placeholder={t("create_tender.ph_estimated_value")}
                value={formData.estimated_value}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="currency">{removeStars(t("create_tender.lbl_currency")) || "العملة"}</label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className={styles.selectField}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {t(`create_tender.opt_curr_${currency.toLowerCase()}`, currency)}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="execution_location">{removeStars(t("create_tender.lbl_execution_location")) || "مكان التنفيذ"}</label>
              <input
                type="text"
                id="execution_location"
                name="execution_location"
                placeholder={t("create_tender.ph_execution_location")}
                value={formData.execution_location}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="submission_start">{removeStars(t("create_tender.lbl_start_date")) || "تاريخ البدء"}</label>
              <input
                type="date"
                id="submission_start"
                name="submission_start"
                value={formData.submission_start}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="submission_deadline">{removeStars(t("create_tender.lbl_deadline")) || "الموعد النهائي للتقديم"}</label>
              <input
                type="date"
                id="submission_deadline"
                name="submission_deadline"
                value={formData.submission_deadline}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>
          </div>

          {/* سعر دفاتر الشروط بدون نجمة وبمقاس متناسق */}
          <div className={styles.row} style={{ marginTop: "10px" }}>
            <div className={styles.fieldGroup} style={{ maxWidth: "32%" }}>
              <label htmlFor="attachment_price">سعر دفاتر الشروط</label>
              <input
                type="number"
                id="attachment_price"
                name="attachment_price"
                placeholder="مثال: 50000"
                value={formData.attachment_price}
                onChange={handleChange}
                className={styles.inputField}
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className={styles.actionsContainer}>
          <button 
            type="button" 
            onClick={handleSubmit} 
            className={styles.publishBtn}
            disabled={isSubmitting}
          >
            {isSubmitting 
              ? (t("create_tender.btn_saving", "جاري الحفظ...") || "جاري الحفظ...") 
              : (t("create_tender.btn_save_draft", "حفظ كمسودة") || "حفظ كمسودة")}
          </button>
        </div>
      </div>
    </div>
  );
}