import React, { useEffect, useState, useMemo, useCallback, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService } from '../services/tenders.service';
import Sidebar from '../component/Sidebar';
import TopHeader from '../component/TopHeader';
import styles from './Dashboard.module.css';

// 🚀 Lazy loading sub-components for publisher dashboard tabs
const CreateTender = lazy(() => import('../component/CreateTender'));
const ReceivedBids = lazy(() => import('../component/ReceivedBids'));
const CommitteesEvaluation = lazy(() => import('../component/CommitteesEvaluation'));
const CompanyProfile = lazy(() => import('../component/CompanyProfile'));
const SettingsPage = lazy(() => import('../component/SettingsPage'));

const getBadgeClass = (status) => {
  switch (status) {
    case 'DRAFT': return styles['badge-draft'];
    case 'PUBLISHED': return styles['badge-published'];
    case 'EVALUATING': return styles['badge-evaluating'];
    case 'AWARDED': return styles['badge-awarded'];
    default: return '';
  }
};

const formatValue = (value) => {
  return new Intl.NumberFormat('en-US').format(value || 0);
};

export default function TendersDashboard({ onLogout }) {
  const { t } = useTranslation();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState(window.location.hash || '#dashboard');
  const [orgDetails, setOrgDetails] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const getStatusText = useCallback((status) => {
    switch (status) {
      case 'DRAFT': return t('dashboard.status.draft');
      case 'PUBLISHED': return t('dashboard.status.published');
      case 'EVALUATING': return t('dashboard.status.evaluating');
      case 'AWARDED': return t('dashboard.status.awarded');
      default: return status;
    }
  }, [t]);

  const toggleMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(prev => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  // 1. Fetch initial tenders and organization details
  useEffect(() => {
    let isMounted = true;

    tendersService.getAllTenders()
      .then((data) => {
        if (isMounted) {
          setTenders(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching tenders:", err);
        if (isMounted) setLoading(false);
      });

    tendersService.getOrgDetails()
      .then((data) => {
        if (isMounted) setOrgDetails(data);
      })
      .catch((err) => {
        console.error("Error fetching org details for profile:", err);
      });

    return () => { isMounted = false; };
  }, []);

  // 2. Listen to hash changes for instant navigation
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentView(window.location.hash || '#dashboard');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // ⚡ Derived stats computed with useMemo
  const stats = useMemo(() => {
    return tenders.reduce((acc, current) => {
      const statusLower = current.status ? current.status.toLowerCase() : '';
      if (acc[statusLower] !== undefined) {
        acc[statusLower] += 1;
      }
      return acc;
    }, { draft: 0, published: 0, evaluating: 0, awarded: 0 });
  }, [tenders]);

  // ⚡ Derived filtered tenders
  const filteredTenders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return tenders;
    return tenders.filter(t =>
      t.title.toLowerCase().includes(term) ||
      t.tender_number.toLowerCase().includes(term) ||
      t.description.toLowerCase().includes(term)
    );
  }, [searchTerm, tenders]);

  // Add new tender
  const handleAddTender = useCallback((newTender) => {
    setTenders((prev) => [newTender, ...prev]);
    window.location.hash = '#dashboard';
  }, []);

  const handleCancelCreate = useCallback(() => {
    window.location.hash = '#dashboard';
  }, []);

  // Navigation handler
  const handleNavigate = useCallback((view) => {
    if (view === 'COMPANY_PROFILE') {
      window.location.hash = '#company-profile';
    }
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleSaveProfile = useCallback(() => {
    window.location.hash = '#dashboard';
  }, []);

  const TabLoader = () => (
    <div className={styles['loader-container']}>
      <div className={styles.spinner}></div>
      <p>{t('dashboard.loading_section')}</p>
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={`${styles['glow-orb']} ${styles['orb-cyan']}`}></div>
      <div className={`${styles['glow-orb']} ${styles['orb-purple']}`}></div>

      <Sidebar
        onLogout={onLogout}
        isOpen={mobileSidebarOpen}
        onClose={closeMobileSidebar}
      />

      <div className={styles['main-layout']}>
        <TopHeader
          onNavigate={handleNavigate}
          currentView={currentView === '#company-profile' ? 'COMPANY_PROFILE' : currentView}
          onLogout={onLogout}
          onToggleMobileSidebar={toggleMobileSidebar}
        />

        <main className={styles['content-scrollable']}>
          <Suspense fallback={<TabLoader />}>
            {currentView === '#new-tender' ? (
              <CreateTender
                onAddTender={handleAddTender}
                existingCount={tenders.length}
                onCancel={handleCancelCreate}
              />
            ) : currentView === '#received-bids' ? (
              <ReceivedBids />
            ) : currentView === '#committees' ? (
              <CommitteesEvaluation />
            ) : currentView === '#company-profile' ? (
              <CompanyProfile initialData={orgDetails} onSave={handleSaveProfile} />
            ) : currentView === '#settings' ? (
              <SettingsPage />
            ) : (
              <>
                <section className={styles['stats-grid']}>
                  <div className={`${styles['stat-card']} ${styles['stat-draft']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.draft_tenders')}</span>
                      <span className={styles['stat-value']}>{stats.draft}</span>
                    </div>
                    <div className={styles['stat-icon-wrapper']}>
                      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </div>
                  </div>

                  <div className={`${styles['stat-card']} ${styles['stat-published']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.published_tenders')}</span>
                      <span className={styles['stat-value']}>{stats.published}</span>
                    </div>
                    <div className={styles['stat-icon-wrapper']}>
                      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                  </div>

                  <div className={`${styles['stat-card']} ${styles['stat-evaluating']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.under_evaluation')}</span>
                      <span className={styles['stat-value']}>{stats.evaluating}</span>
                    </div>
                    <div className={styles['stat-icon-wrapper']}>
                      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 022 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                  </div>

                  <div className={`${styles['stat-card']} ${styles['stat-awarded']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.awarded_tenders')}</span>
                      <span className={styles['stat-value']}>{stats.awarded}</span>
                    </div>
                    <div className={styles['stat-icon-wrapper']}>
                      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                    </div>
                  </div>
                </section>

                <section className={styles['table-section']}>
                  <div className={styles['table-header-row']}>
                    <h3>{t('dashboard.table_title')}</h3>
                    <div className={styles['search-wrapper']}>
                      <span className={styles['search-icon']}>
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        placeholder={t('dashboard.search_placeholder')}
                        className={styles['search-input']}
                        value={searchTerm}
                        onChange={handleSearchChange}
                      />
                    </div>
                  </div>

                  {loading ? (
                    <div className={styles['loader-container']}>
                      <div className={styles.spinner}></div>
                      <p>{t('dashboard.loading_tenders')}</p>
                    </div>
                  ) : filteredTenders.length === 0 ? (
                    <div className={styles['no-data']}>
                      <p>{t('dashboard.no_tenders')}</p>
                    </div>
                  ) : (
                    <div className={styles['table-container']}>
                      <table className={styles['tenders-table']}>
                        <thead>
                          <tr>
                            <th>{t('dashboard.col_number')}</th>
                            <th>{t('dashboard.col_title')}</th>
                            <th>{t('dashboard.col_description')}</th>
                            <th>{t('dashboard.col_value')}</th>
                            <th>{t('dashboard.col_duration')}</th>
                            <th>{t('dashboard.col_status')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTenders.map((tender) => (
                            <tr key={tender.tender_number}>
                              <td className={styles['tender-number-cell']}>
                                {tender.tender_number}
                              </td>
                              <td className={styles['tender-title-cell']} title={tender.title}>
                                {tender.title}
                              </td>
                              <td className={styles['tender-desc-cell']} title={tender.description}>
                                {tender.description}
                              </td>
                              <td>
                                <span className={styles['value-badge']}>
                                  {formatValue(tender.estimated_value)}
                                </span>
                                <span className={styles.currency}>
                                  {tender.currency}
                                </span>
                              </td>
                              <td>
                                {tender.execution_period}
                              </td>
                              <td>
                                <span className={`${styles.badge} ${getBadgeClass(tender.status)}`}>
                                  {getStatusText(tender.status)}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}