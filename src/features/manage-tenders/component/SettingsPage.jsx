import React, { useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import styles from './SettingsPage.module.css';

export default function SettingsPage() {
  const { theme, setTheme, toggleTheme, isDark } = useTheme();
  const [showSaveToast, setShowSaveToast] = useState(false);

  const handleSaveSettings = () => {
    setShowSaveToast(true);
    setTimeout(() => {
      setShowSaveToast(false);
    }, 3000);
  };

  return (
    <div className={styles.container}>
      {/* Header Title */}
      <div className={styles.header}>
        <h2>
          <span>⚙️</span> System Settings & Preferences
        </h2>
        <p>Customize your TenderFlow portal interface and theme appearance.</p>
      </div>

      <div className={styles.settingsGrid}>
        {/* Theme & Display Settings Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>🎨</div>
            <div>
              <h3 className={styles.cardTitle}>Appearance & Theme</h3>
              <p className={styles.cardSubtitle}>Choose between Light Mode and Dark Mode displays</p>
            </div>
          </div>

          {/* Dark Mode Switch */}
          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>
                {isDark ? '🌙 Dark Mode Active' : '☀️ Light Mode Active'}
              </span>
              <span className={styles.settingDesc}>
                Toggle system color palette between Liquid Light and Dark Navy.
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
              Quick Theme Selector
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
                <span className={styles.previewTitle}>☀️ Liquid Light</span>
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
                <span className={styles.previewTitle}>🌙 Dark Navy</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Save Confirmation */}
      {showSaveToast && (
        <div className={styles.toastBanner}>
          <span>✓</span>
          <span>Your preference settings have been saved successfully!</span>
        </div>
      )}

      {/* Action Button */}
      <button className={styles.saveBtn} onClick={handleSaveSettings}>
        Save Preference Settings
      </button>
    </div>
  );
}