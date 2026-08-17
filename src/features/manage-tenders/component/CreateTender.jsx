import React, { useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import styles from "./CreateTender.module.css";

export default function CreateTender({
  onAddTender,
  existingCount = 5,
  onCancel,
}) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    estimated_value: "",
    currency: "SAR",
    execution_period: "",
    fileName: "",
  });

  const tenderNumber = useMemo(() => {
    const nextNumber = existingCount + 1;
    return `TND-2026-0${nextNumber < 10 ? "0" + nextNumber : nextNumber}`;
  }, [existingCount]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleFileChange = useCallback((e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, fileName: e.target.files[0].name }));
    }
  }, []);

  const handleSubmit = useCallback((status) => {
    if (!formData.title.trim()) {
      alert(t("create_tender.err_title"));
      return;
    }
    if (!formData.description.trim()) {
      alert(t("create_tender.err_desc"));
      return;
    }
    if (!formData.estimated_value) {
      alert(t("create_tender.err_value"));
      return;
    }
    if (!formData.execution_period.trim()) {
      alert(t("create_tender.err_period"));
      return;
    }

    const newTender = {
      tender_number: tenderNumber,
      title: formData.title,
      description: formData.description,
      estimated_value: parseFloat(formData.estimated_value) || 0,
      currency: formData.currency,
      execution_period: formData.execution_period,
      status: status,
    };

    onAddTender?.(newTender);

    alert(
      status === "DRAFT"
        ? t("create_tender.msg_draft_success", { number: tenderNumber })
        : t("create_tender.msg_publish_success", { number: tenderNumber })
    );
  }, [formData, tenderNumber, onAddTender, t]);

  const handleCancelClick = useCallback(() => {
    onCancel?.();
  }, [onCancel]);

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>{t("create_tender.page_title")}</h2>
          <p>{t("create_tender.page_subtitle")}</p>
        </div>
        <button
          onClick={handleCancelClick}
          className={styles.cancelBtnTop}
          title={t("create_tender.cancel_return")}
        >
          {t("create_tender.cancel_return")}
        </button>
      </div>

      <div className={styles.formContainer}>
        {/* Section 1: Basic Info */}
        <section className={styles.formSection}>
          <h3 className={styles.sectionTitle}>{t("create_tender.sec_basic_info")}</h3>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="tender_number">{t("create_tender.lbl_tender_number")}</label>
              <input
                type="text"
                id="tender_number"
                value={tenderNumber}
                disabled
                className={styles.inputDisabled}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="title">{t("create_tender.lbl_title")}</label>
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
          </div>

          <div className={styles.fieldGroupFull}>
            <label htmlFor="description">{t("create_tender.lbl_description")}</label>
            <textarea
              id="description"
              name="description"
              placeholder={t("create_tender.ph_description")}
              value={formData.description}
              onChange={handleChange}
              rows={4}
              required
              className={styles.textareaField}
            />
          </div>
        </section>

        {/* Section 2: Financial & Timeline */}
        <section className={styles.formSection}>
          <h3 className={styles.sectionTitle}>{t("create_tender.sec_financial_timeline")}</h3>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="estimated_value">{t("create_tender.lbl_estimated_value")}</label>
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
              <label htmlFor="currency">{t("create_tender.lbl_currency")}</label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className={styles.selectField}
              >
                <option value="SAR">SAR</option>
                <option value="USD">USD</option>
                <option value="SYR">SYR</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="execution_period">{t("create_tender.lbl_execution_period")}</label>
              <input
                type="text"
                id="execution_period"
                name="execution_period"
                placeholder={t("create_tender.ph_execution_period")}
                value={formData.execution_period}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Documents */}
        <section className={styles.formSection}>
          <h3 className={styles.sectionTitle}>{t("create_tender.sec_documents")}</h3>
          <div className={styles.fileUploadArea}>
            <p className={styles.fileUploadText}>
              {t("create_tender.doc_upload_note")}
            </p>
            <div className={styles.customFileInputWrapper}>
              <input
                type="file"
                id="tender_document"
                onChange={handleFileChange}
                className={styles.hiddenFileInput}
              />
              <label
                htmlFor="tender_document"
                className={styles.customFileInputLabel}
              >
                <svg
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                <span>{t("create_tender.btn_choose_file")}</span>
              </label>
              {formData.fileName && (
                <span className={styles.fileNameText}>
                  {t("create_tender.selected_file", { fileName: formData.fileName })}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className={styles.actionsContainer}>
          <button
            type="button"
            onClick={() => handleSubmit("DRAFT")}
            className={styles.draftBtn}
          >
            {t("create_tender.btn_save_draft")}
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("PUBLISHED")}
            className={styles.publishBtn}
          >
            {t("create_tender.btn_publish_now")}
          </button>
        </div>
      </div>
    </div>
  );
}