import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService } from '../services/tenders.service';
import styles from '../dashboard-page/Dashboard.module.css';

export default function TopHeader({ onNavigate, currentView, onLogout, onToggleMobileSidebar }) {
  const { t } = useTranslation();
  const [orgDetails, setOrgDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    localStorage.clear();
    window.location.hash = '';
    if (onLogout) {
      onLogout();
    } else {
      window.location.reload();
    }
  };

  useEffect(() => {
    let isMounted = true;
    
    tendersService.getOrgDetails()
      .then((result) => {
        if (isMounted) {
          if (result && result.success && result.data) {
            setOrgDetails(result.data);
          } else {
            // محاولة جلب البيانات المخزنة محلياً في حال عدم إرجاع البيانات من الخدمة مباشرة
            const localUser = localStorage.getItem('user');
            if (localUser) {
              try {
                const parsedUser = JSON.parse(localUser);
                setOrgDetails(parsedUser);
              } catch (e) {
                console.error("Error parsing local user data:", e);
              }
            }
          }
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching org details:", err);
        if (isMounted) {
          const localUser = localStorage.getItem('user');
          if (localUser) {
            try {
              setOrgDetails(JSON.parse(localUser));
            } catch (e) {
              console.error("Error parsing local user fallback:", e);
            }
          }
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // استخراج البيانات مع وجود قيم افتراضية واضحة
  const orgName = orgDetails?.org_name || orgDetails?.company_name || orgDetails?.name || t('header.default_org_name', 'الشركة الكبرى للمقاولات');
  const taxNumber = orgDetails?.tax_number || orgDetails?.tax_id || '300984712';
  const email = orgDetails?.email || orgDetails?.contact_email || 'info@company.com';
  const commercialReg = orgDetails?.commercial_register || orgDetails?.license_number || '101048291';

  return (
    <header className={styles.header}>
      <div className={styles['header-left-zone']}>
        {/* Mobile Hamburger Menu Toggle Button */}
        <button 
          className={styles['mobile-menu-btn']} 
          onClick={onToggleMobileSidebar}
          aria-label={t('header.toggle_navigation', 'فتح القائمة الجانبية')}
          title={t('header.open_menu', 'القائمة')}
        >
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className={styles['header-welcome']}>
          {loading ? (
            <div className={styles['shimmer-text']} style={{ width: '280px', height: '36px' }}></div>
          ) : (
            <>
              <h1>{t('header.welcome', { name: orgName, defaultValue: `مرحباً بك، ${orgName}` })}</h1>
              <div className={styles['org-meta']}>
                <span className={styles['meta-badge']}>
                  <strong>{t('header.tax_id', 'الرقم الضريبي')}:</strong> {taxNumber}
                </span>
                <span className={styles['meta-badge']}>
                  <strong>{t('header.email', 'البريد الإلكتروني')}:</strong> {email}
                </span>
                <span className={styles['meta-badge']}>
                  <strong>{t('header.commercial_register', 'السجل التجاري')}:</strong> {commercialReg}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={styles['header-actions']}>
        {/* Profile Icon */}
        <button 
          className={`${styles['notification-btn']} ${currentView === 'COMPANY_PROFILE' ? styles['active-icon-btn'] : ''}`} 
          onClick={() => onNavigate('COMPANY_PROFILE')}
          title={t('header.company_profile', 'ملف الشركة')}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </button>

        {/* Notifications Icon */}
        <button className={styles['notification-btn']} title={t('header.notifications', 'الإشعارات')}>
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className={styles['badge-dot']}></span>
        </button>
      </div>
    </header>
  );
}