import React, { useState, useMemo, useCallback } from "react";
import styles from "./CreateTender.module.css";

export default function CreateTender({
  onAddTender,
  existingCount = 5,
  onCancel,
}) {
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
      alert("Please enter tender title first.");
      return;
    }
    if (!formData.description.trim()) {
      alert("Please enter full tender description.");
      return;
    }
    if (!formData.estimated_value) {
      alert("Please enter estimated value.");
      return;
    }
    if (!formData.execution_period.trim()) {
      alert("Please enter execution period.");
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
        ? `Tender ${tenderNumber} saved as draft successfully!`
        : `Tender ${tenderNumber} published live for partner bids!`,
    );
  }, [formData, tenderNumber, onAddTender]);

  const handleCancelClick = useCallback(() => {
    onCancel?.();
  }, [onCancel]);

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>Create New Tender</h2>
          <p>Fill out the fields below accurately to publish the tender opportunity.</p>
        </div>
        <button
          onClick={handleCancelClick}
          className={styles.cancelBtnTop}
          title="Back to Dashboard"
        >
          Cancel & Return
        </button>
      </div>

      <div className={styles.formContainer}>
        {/* Section 1: Basic Info */}
        <section className={styles.formSection}>
          <h3 className={styles.sectionTitle}>Basic Tender Information</h3>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="tender_number">Tender Number (Auto Generated)</label>
              <input
                type="text"
                id="tender_number"
                value={tenderNumber}
                disabled
                className={styles.inputDisabled}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="title">Tender Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="e.g. Infrastructure Development Project"
                value={formData.title}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>
          </div>

          <div className={styles.fieldGroupFull}>
            <label htmlFor="description">Full Tender Description *</label>
            <textarea
              id="description"
              name="description"
              placeholder="Enter detailed engineering or operational scope and objectives..."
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
          <h3 className={styles.sectionTitle}>Financial & Timeline Details</h3>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="estimated_value">Estimated Value *</label>
              <input
                type="number"
                id="estimated_value"
                name="estimated_value"
                placeholder="Enter estimated project budget"
                value={formData.estimated_value}
                onChange={handleChange}
                required
                className={styles.inputField}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="currency">Currency *</label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className={styles.selectField}
              >
                <option value="SAR">SAR (Saudi Riyal)</option>
                <option value="USD">USD (US Dollar)</option>
                <option value="SYR">SYR (Syrian Pound)</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="execution_period">Execution Period *</label>
              <input
                type="text"
                id="execution_period"
                name="execution_period"
                placeholder="e.g. 12 Months"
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
          <h3 className={styles.sectionTitle}>Tender Documents & Files</h3>
          <div className={styles.fileUploadArea}>
            <p className={styles.fileUploadText}>
              Please attach approved technical specifications and Terms of Reference (TOR)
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
                <span>Choose File</span>
              </label>
              {formData.fileName && (
                <span className={styles.fileNameText}>
                  Selected File: {formData.fileName}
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
            Save as Draft
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("PUBLISHED")}
            className={styles.publishBtn}
          >
            Publish Tender Immediately
          </button>
        </div>
      </div>
    </div>
  );
}
