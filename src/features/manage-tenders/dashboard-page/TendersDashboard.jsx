import React, { useEffect, useState, useMemo, useCallback, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService } from '../services/tenders.service';
import Sidebar from '../component/Sidebar';
import TopHeader from '../component/TopHeader';
import styles from './Dashboard.module.css';

const CreateTender = lazy(() => import('../component/CreateTender'));
const ReceivedBids = lazy(() => import('../component/ReceivedBids'));
const CommitteesEvaluation = lazy(() => import('../component/CommitteesEvaluation'));
const CompanyProfile = lazy(() => import('../component/CompanyProfile'));
const SettingsPage = lazy(() => import('../component/SettingsPage'));
const Detail = lazy(() => import('../component/Detail')); // 👈 استدعاء صفحة التفاصيل

const getBadgeClass = (status) => {
  const s = String(status || '').toUpperCase();
  switch (s) {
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

const formatDate = (dateString) => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(dateString);
  }
};

export default function TendersDashboard({ onLogout }) {
  const { t } = useTranslation();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState(window.location.hash || '#dashboard');
  const [orgDetails, setOrgDetails] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedTender, setSelectedTender] = useState(null);

  const getStatusText = useCallback((status) => {
    const s = String(status || '').toUpperCase();
    switch (s) {
      case 'DRAFT': return t('dashboard.status.draft');
      case 'PUBLISHED': return t('dashboard.status.published');
      case 'EVALUATING': return t('dashboard.status.evaluating');
      case 'AWARDED': return t('dashboard.status.awarded');
      default: return s || status;
    }
  }, [t]);

  const toggleMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(prev => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    tendersService.getAllTenders()
      .then((result) => {
        if (isMounted && result.success) {
          setTenders(result.data || []);
        }
        if (isMounted) setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching tenders:", err);
        if (isMounted) setLoading(false);
      });

    tendersService.getOrgDetails()
      .then((result) => {
        if (isMounted && result.success) {
          setOrgDetails(result.data);
        }
      });

    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentView(window.location.hash || '#dashboard');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const stats = useMemo(() => {
    return tenders.reduce((acc, current) => {
      const statusLower = String(current?.status ?? '').toUpperCase();
      if (acc[statusLower] !== undefined) {
        acc[statusLower] += 1;
      }
      return acc;
    }, { draft: 0, published: 0, evaluating: 0, awarded: 0 });
  }, [tenders]);

  const filteredTenders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return tenders;
    return tenders.filter(t =>
      (t.title || '').toLowerCase().includes(term) ||
      (t.description || '').toLowerCase().includes(term) ||
      (t.execution_location || '').toLowerCase().includes(term)
    );
  }, [searchTerm, tenders]);

  const handleAddTender = useCallback((newTender) => {
    if (newTender && typeof newTender === 'object') {
      setTenders((prev) => [newTender, ...prev]);
    }
    tendersService.getAllTenders().then((result) => {
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        setTenders(result.data);
      }
    });
    window.location.hash = '#dashboard';
  }, []);

  const handleCancelCreate = useCallback(() => {
    window.location.hash = '#dashboard';
  }, []);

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

  const handleViewDetails = (tender) => {
    setSelectedTender(tender);
    localStorage.setItem('selectedTender', JSON.stringify(tender));
    window.location.hash = '#detail';
  };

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
            {currentView === '#detail' ? (
              <Detail
                tender={selectedTender}
                onBack={() => { window.location.hash = '#dashboard'; }}
              />
            ) : currentView === '#new-tender' ? (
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
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-published']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.published_tenders')}</span>
                      <span className={styles['stat-value']}>{stats.published}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-evaluating']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.under_evaluation')}</span>
                      <span className={styles['stat-value']}>{stats.evaluating}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-awarded']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.awarded_tenders')}</span>
                      <span className={styles['stat-value']}>{stats.awarded}</span>
                    </div>
                  </div>
                </section>

                <section className={styles['table-section']}>
                  <div className={styles['table-header-row']}>
                    <h3>متابعة المناقصات المركزية</h3>
                    <div className={styles['search-wrapper']}>
                      <input
                        type="text"
                        placeholder="ابحث بالعنوان، الوصف، أو المكان..."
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
                            <th>العنوان</th>
                            <th>مكان التنفيذ</th>
                            <th>القيمة التقديرية</th>
                            <th>فترة التقديم</th>
                            <th>الحالة</th>
                            <th>الإجراءات</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTenders.map((tender, index) => (
                            <tr key={tender.id || index}>
                              <td title={tender.title}>{tender.title}</td>
                              <td>{tender.execution_location || '-'}</td>
                              <td>
                                <span className={styles['value-badge']}>
                                  {formatValue(tender.estimated_value)}
                                </span>{' '}
                                <span className={styles.currency}>{tender.currency}</span>
                              </td>
                              <td>
                                {formatDate(tender.submission_start)}
                                <br /> إلى <br />
                                {formatDate(tender.submission_deadline)}
                              </td>
                              <td>
                                <span className={`${styles.badge} ${getBadgeClass(tender.status)}`}>
                                  {getStatusText(tender.status)}
                                </span>
                              </td>
                              <td>
                                <button
                                  style={{
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #3b82f6',
                                    background: '#eff6ff',
                                    color: '#1d4ed8',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                  }}
                                  onClick={() => handleViewDetails(tender)}
                                >
                                  التفاصيل
                                </button>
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