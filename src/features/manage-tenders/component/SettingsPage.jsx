import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../context/ThemeContext';
import styles from './SettingsPage.module.css';

export default function SettingsPage() {
  const { theme, setTheme, toggleTheme, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const [showSaveToast, setShowSaveToast] = useState(false);

  // تحديث اتجاه الصفحة (RTL / LTR) ولغة الـ HTML تلقائياً
  useEffect(() => {
    const currentLang = i18n.language || 'ar';
    const isArabic = currentLang.startsWith('ar');
    
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    document.documentElement.lang = isArabic ? 'ar' : 'en';
  }, [i18n.language]);

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
  };

  const handleSaveSettings = () => {
    setShowSaveToast(true);
    setTimeout(() => {
      setShowSaveToast(false);
    }, 3000);
  };

  const isArabic = i18n.language?.startsWith('ar');

  return (
    <div className={styles.container}>
      {/* Header Title */}
      <div className={styles.header}>
        <h2>
          <span>⚙️</span> {t('settings.title')}
        </h2>
        <p>{t('settings.subtitle')}</p>
      </div>

      <div className={styles.settingsGrid}>
        {/* Language & Regional Settings Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>🌐</div>
            <div>
              <h3 className={styles.cardTitle}>{t('settings.language_title')}</h3>
              <p className={styles.cardSubtitle}>{t('settings.language_subtitle')}</p>
            </div>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>{t('settings.select_language')}</span>
              <span className={styles.settingDesc}>
                {isArabic ? 'اللغة الحالية: العربية' : 'Current Language: English'}
              </span>
            </div>
          </div>

          {/* Language Selector Cards */}
          <div className={styles.languageSelectors}>
            <button
              type="button"
              className={`${styles.langCard} ${isArabic ? styles.activeLang : ''}`}
              onClick={() => handleLanguageChange('ar')}
            >
              <span className={styles.flagIcon}>🇸🇦</span>
              <span className={styles.langName}>العربية</span>
            </button>

            <button
              type="button"
              className={`${styles.langCard} ${!isArabic ? styles.activeLang : ''}`}
              onClick={() => handleLanguageChange('en')}
            >
              <span className={styles.flagIcon}>🇺🇸</span>
              <span className={styles.langName}>English</span>
            </button>
          </div>
        </div>

        {/* Theme & Display Settings Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>🎨</div>
            <div>
              <h3 className={styles.cardTitle}>{t('settings.appearance_title')}</h3>
              <p className={styles.cardSubtitle}>{t('settings.appearance_subtitle')}</p>
            </div>
          </div>

          {/* Dark Mode Switch */}
          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>
                {isDark ? t('settings.dark_mode_active') : t('settings.light_mode_active')}
              </span>
              <span className={styles.settingDesc}>
                {t('settings.dark_mode_desc')}
              </span>
            </div>

            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={isDark}
                onChange={toggleTheme}
                aria-label="Toggle Dark Mode"
              />
              <span className={styles.slider}>
                <span className={styles.sliderKnob} />
              </span>
            </label>
          </div>

          {/* Theme Visual Selector */}
          <div style={{ marginTop: '16px' }}>
            <span className={styles.settingLabel} style={{ fontSize: '0.85rem' }}>
              {t('settings.quick_theme')}
            </span>
            <div className={styles.themePreviews}>
              {/* Light Mode Selector Card */}
              <div
                className={`${styles.previewCard} ${!isDark ? styles.activePreview : ''}`}
                onClick={() => setTheme('light')}
              >
                <div className={`${styles.previewBox} ${styles.previewLight}`}>
                  <div className={styles.previewSidebar} />
                  <div className={styles.previewContent}>
                    <div className={styles.previewLine} style={{ width: '80%' }} />
                    <div className={styles.previewLine} style={{ width: '60%' }} />
                  </div>
                </div>
                <span className={styles.previewTitle}>☀️ {t('settings.theme_light')}</span>
              </div>

              {/* Dark Mode Selector Card */}
              <div
                className={`${styles.previewCard} ${isDark ? styles.activePreview : ''}`}
                onClick={() => setTheme('dark')}
              >
                <div className={`${styles.previewBox} ${styles.previewDark}`}>
                  <div className={styles.previewSidebar} />
                  <div className={styles.previewContent}>
                    <div className={styles.previewLine} style={{ width: '80%', background: '#38BDF8' }} />
                    <div className={styles.previewLine} style={{ width: '60%', background: '#64748B' }} />
                  </div>
                </div>
                <span className={styles.previewTitle}>🌙 {t('settings.theme_dark')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Save Confirmation */}
      {showSaveToast && (
        <div className={styles.toastBanner}>
          <span>✓</span>
          <span>{t('settings.saved_toast')}</span>
        </div>
      )}

      {/* Action Button */}
      <button className={styles.saveBtn} onClick={handleSaveSettings}>
        {t('settings.save_btn')}
      </button>
    </div>
  );
}