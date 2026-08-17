import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './CompanyProfile.module.css';

export default function CompanyProfile({ initialData, onSave }) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const [isEditing, setIsEditing] = useState(false);
  const [hasPendingUpdate, setHasPendingUpdate] = useState(false);
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);

  const [profile, setProfile] = useState({
    companyName: '',
    registrationNumber: '',
    taxNumber: '',
    commercialActivity: '',
    email: '',
    phoneNumber: '',
    city: '',
    address: '',
    status: '',
    logo: null
  });

  const [previewLogo, setPreviewLogo] = useState(null);

  useEffect(() => {
    const pendingData = localStorage.getItem('pending_profile_update');
    if (pendingData) {
      setHasPendingUpdate(true);
    }

    if (initialData) {
      setProfile({
        companyName: initialData.org_name || 'Namaa Development & Investment Co.', 
        registrationNumber: initialData.registration_number || '1010203040', 
        taxNumber: initialData.tax_number || '300012345600003', 
        commercialActivity: initialData.commercial_activity || 'Real Estate Development, Investment & Contracting',
        email: initialData.email || 'info@namaa-dev.sa', 
        phoneNumber: initialData.phone_number || '+966 50 123 4567',
        city: initialData.city || 'Riyadh',
        address: initialData.address || 'Olaya Main Road - Al-Sahafa District',
        status: initialData.status || 'ACTIVE',
        logo: initialData.logo || null
      });
    } else {
      setProfile({
        companyName: 'Namaa Development & Investment Co.',
        registrationNumber: '1010203040',
        taxNumber: '300012345600003',
        commercialActivity: 'Real Estate Development, Investment & Contracting',
        email: 'info@namaa-dev.sa',
        phoneNumber: '+966 50 123 4567',
        city: 'Riyadh',
        address: 'Olaya Main Road - Al-Sahafa District',
        status: 'ACTIVE',
        logo: null
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfile(prev => ({ ...prev, logo: imageUrl }));
      setPreviewLogo(imageUrl);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setIsEditing(false);

    localStorage.setItem('pending_profile_update', JSON.stringify(profile));
    setHasPendingUpdate(true);

    setShowSuccessMsg(true);
    setTimeout(() => setShowSuccessMsg(false), 4000);

    if (onSave) onSave(profile);
  };

  const handleEnableEditing = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditing(true);
  };

  const getStatusBadge = useCallback((status) => {
    if (hasPendingUpdate) {
      return { 
        text: t('company_profile.status.pending_approval'), 
        style: { backgroundColor: '#fef3c7', color: '#d97706' } 
      };
    }
    switch (status) {
      case 'ACTIVE': return { 
        text: t('company_profile.status.active'), 
        style: { backgroundColor: 'rgba(45, 212, 191, 0.1)', color: '#0f766e' } 
      };
      case 'PENDING': return { 
        text: t('company_profile.status.pending_review'), 
        style: { backgroundColor: '#fef3c7', color: '#d97706' } 
      };
      case 'SUSPENDED': return { 
        text: t('company_profile.status.suspended'), 
        style: { backgroundColor: '#fee2e2', color: '#dc2626' } 
      };
      default: return { 
        text: status, 
        style: { backgroundColor: '#f1f5f9', color: '#475569' } 
      };
    }
  }, [hasPendingUpdate, t]);

  const currentStatus = getStatusBadge(profile.status);

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileHeader}>
        <h3>{t('company_profile.page_title')}</h3>
        <p>{t('company_profile.page_subtitle')}</p>
      </div>

      {hasPendingUpdate && (
        <div style={{
          backgroundColor: '#fffbeb',
          color: '#b45309',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontWeight: '500',
          border: '1px solid #fde68a'
        }}>
          {t('company_profile.pending_notice')}
        </div>
      )}

      {showSuccessMsg && (
        <div style={{
          backgroundColor: '#d1fae5',
          color: '#065f46',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontWeight: 'bold',
          border: '1px solid #a7f3d0'
        }}>
          {t('company_profile.success_notice')}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className={styles.profileForm}>
        
        {/* Logo Section */}
        <div className={styles.logoSection}>
          <div className={styles.logoUploadWrapper}>
            <div className={styles.logoPreview}>
              {previewLogo || profile.logo ? (
                <img src={previewLogo || profile.logo} alt="Company Logo" />
              ) : (
                <div className={styles.logoPlaceholder}>
                  <span>🏢</span>
                  <p>{t('company_profile.logo_placeholder')}</p>
                </div>
              )}
            </div>
            {isEditing && (
              <label className={styles.uploadBtn}>
                {t('company_profile.btn_update_logo')}
                <input type="file" accept="image/*" onChange={handleLogoChange} hidden />
              </label>
            )}
          </div>

          <div className={styles.companyMainInfo}>
            <h2>{profile.companyName || t('company_profile.loading_name')}</h2>
            <span className={styles.badge} style={currentStatus.style}>
              {currentStatus.text}
            </span>
          </div>
        </div>

        {/* Fields Grid */}
        <div className={styles.infoGrid}>
          
          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_official_name')}</label>
            <input 
              type="text" 
              name="companyName" 
              value={profile.companyName} 
              onChange={handleChange} 
              disabled={true} 
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_cr_number')}</label>
            <input 
              type="text" 
              name="registrationNumber" 
              value={profile.registrationNumber} 
              onChange={handleChange} 
              disabled={true} 
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_vat_number')}</label>
            <input 
              type="text" 
              name="taxNumber" 
              value={profile.taxNumber} 
              onChange={handleChange} 
              disabled={true} 
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_commercial_activity')}</label>
            <input 
              type="text" 
              name="commercialActivity" 
              value={profile.commercialActivity} 
              onChange={handleChange} 
              disabled={!isEditing}
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_email')}</label>
            <input 
              type="email" 
              name="email" 
              value={profile.email} 
              onChange={handleChange} 
              disabled={!isEditing}
              className={styles.inputField}
              style={{ direction: 'ltr', textAlign: isRtl ? 'right' : 'left' }}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_phone')}</label>
            <input 
              type="text" 
              name="phoneNumber" 
              value={profile.phoneNumber} 
              onChange={handleChange} 
              disabled={!isEditing}
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_city')}</label>
            <input 
              type="text" 
              name="city" 
              value={profile.city} 
              onChange={handleChange} 
              disabled={!isEditing}
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('company_profile.lbl_address')}</label>
            <input 
              type="text" 
              name="address" 
              value={profile.address} 
              onChange={handleChange} 
              disabled={!isEditing}
              className={styles.inputField}
            />
          </div>

        </div>

        {/* Action Controls */}
        <div className={styles.actionRow}>
          {isEditing ? (
            <>
              <button type="submit" className={styles.saveBtn}>
                {t('company_profile.btn_submit_update')}
              </button>
              <button 
                type="button" 
                className={styles.cancelBtn} 
                onClick={(e) => { e.preventDefault(); setIsEditing(false); }}
              >
                {t('company_profile.btn_cancel')}
              </button>
            </>
          ) : (
            <button 
              type="button" 
              className={styles.editBtn} 
              onClick={handleEnableEditing}
              disabled={hasPendingUpdate}
            >
              {hasPendingUpdate 
                ? t('company_profile.btn_update_pending') 
                : t('company_profile.btn_request_update')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}