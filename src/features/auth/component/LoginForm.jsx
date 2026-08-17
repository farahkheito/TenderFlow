import { useTranslation } from 'react-i18next';
import { useLoginForm } from '../hooks/useLoginForm';
import styles from './Auth.module.css';

/**
 * Mouse click ripple effect helper
 */
const handleButtonClick = (e) => {
  const btn = e.currentTarget;
  const ripple = document.createElement('span');
  ripple.className = styles.ripple;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
};

export default function LoginForm({ onSuccess }) {
  const { t, i18n } = useTranslation();
  const {
    username,
    setUsername,
    password,
    setPassword,
    usernameErr,
    passwordErr,
    isLoading,
    showPassword,
    setShowPassword,
    apiError,
    handleSubmit
  } = useLoginForm({ onSuccess });

  // دالة تغيير اللغة المباشرة
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    document.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <form className={`${styles.form} ${styles.visible}`} onSubmit={(e) => handleSubmit(e, handleButtonClick)}>
      {/* Username Field */}
      <div className={styles.field}>
        <label>{t('auth.lbl_username')}</label>
        <div className={styles['input-wrap']}>
          <span className={styles['field-icon']}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <input
            type="text"
            placeholder={t('auth.ph_username')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        {usernameErr && <p className={`${styles['field-hint']} ${styles.error}`}>{t('auth.err_username_req')}</p>}
      </div>

      {/* Password Field */}
      <div className={styles.field}>
        <label>{t('auth.lbl_password')}</label>
        <div className={styles['input-wrap']}>
          <span className={styles['field-icon']}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder={t('auth.ph_password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className={styles['eye-btn']} type="button" onClick={() => setShowPassword(!showPassword)}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
        {passwordErr && <p className={`${styles['field-hint']} ${styles.error}`}>{t('auth.err_password_req')}</p>}
      </div>

      <div className={styles['forgot-row']}>
        <a href="#forgot" className={styles.forgot}>{t('auth.forgot_password')}</a>
      </div>

      {/* Backend / Network API Error Display */}
      {apiError && (
        <p className={`${styles['field-hint']} ${styles.error}`} style={{ marginBottom: '16px', textAlign: 'center' }}>
          {apiError}
        </p>
      )}

      {/* Submit Button */}
      <button type="submit" className={styles['btn-primary']} disabled={isLoading}>
        {!isLoading ? <span>{t('auth.btn_login')}</span> : <div className={styles['btn-spinner']}></div>}
      </button>

      {/* Language Selector Options (عربي / English) */}
      <div className={styles.langSelectorWrapper}>
        <button
          type="button"
          onClick={() => changeLanguage('ar')}
          className={`${styles.langOptBtn} ${i18n.language === 'ar' ? styles.langOptActive : ''}`}
        >
          العربية
        </button>
        <span className={styles.langDivider}>|</span>
        <button
          type="button"
          onClick={() => changeLanguage('en')}
          className={`${styles.langOptBtn} ${i18n.language === 'en' ? styles.langOptActive : ''}`}
        >
          English
        </button>
      </div>
    </form>
  );
}