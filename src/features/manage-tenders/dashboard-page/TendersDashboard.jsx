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
const Detail = lazy(() => import('../component/Detail'));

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
      case 'DRAFT': return t('dashboard.status.draft', 'مسودة');
      case 'PUBLISHED': return t('dashboard.status.published', 'منشورة');
      case 'EVALUATING': return t('dashboard.status.evaluating', 'قيد التقييم');
      case 'AWARDED': return t('dashboard.status.awarded', 'تمت الترسية');
      default: return s || status;
    }
  }, [t]);

  const toggleMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(prev => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  const fetchTenders = useCallback(async () => {
    setLoading(true);
    const result = await tendersService.getAllTenders();
    if (result.success) {
      setTenders(result.data || []);
    }
    setLoading(false);
  }, []);

  // 🟢 جلب المناقصات فور تحميل اللوحة مباشرة
  useEffect(() => {
    fetchTenders();
  }, [fetchTenders]);

  useEffect(() => {
    tendersService.getOrgDetails().then((result) => {
      if (result.success) setOrgDetails(result.data);
    });
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentView(window.location.hash || '#dashboard');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (currentView === '#dashboard' || currentView === '' || currentView === '#') {
      fetchTenders();
    }
  }, [currentView, fetchTenders]);

  const stats = useMemo(() => {
    return tenders.reduce((acc, current) => {
      const s = String(current?.status ?? '').toUpperCase();
      if (acc[s] !== undefined) {
        acc[s] += 1;
      }
      return acc;
    }, { DRAFT: 0, PUBLISHED: 0, EVALUATING: 0, AWARDED: 0 });
  }, [tenders]);

  const filteredTenders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return tenders;
    return tenders.filter(t =>
      (t.title || '').toLowerCase().includes(term) ||
      (t.description || '').toLowerCase().includes(term) ||
      (t.execution_location || t.location || '').toLowerCase().includes(term)
    );
  }, [searchTerm, tenders]);

  const handleAddTender = useCallback(async (newTender) => {
    if (newTender) {
      setTenders(prev => [newTender, ...prev]);
    }
    setTimeout(async () => {
      await fetchTenders();
    }, 500);
    window.location.hash = '#dashboard';
  }, [fetchTenders]);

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
    const normalizedTender = {
      ...tender,
      id: tender.id || tender._id || tender.tender_id
    };
    setSelectedTender(normalizedTender);
    localStorage.setItem('selectedTender', JSON.stringify(normalizedTender));
    window.location.hash = '#detail';
  };

  const TabLoader = () => (
    <div className={styles['loader-container']}>
      <div className={styles.spinner}></div>
      <p>{t('dashboard.loading_section', 'جاري التحميل...')}</p>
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
                onDataChange={fetchTenders}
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
                      <span className={styles['stat-label']}>{t('dashboard.draft_tenders', 'المسودات')}</span>
                      <span className={styles['stat-value']}>{stats.DRAFT}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-published']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.published_tenders', 'المنشورة')}</span>
                      <span className={styles['stat-value']}>{stats.PUBLISHED}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-evaluating']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.under_evaluation', 'قيد التقييم')}</span>
                      <span className={styles['stat-value']}>{stats.EVALUATING}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-awarded']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>{t('dashboard.awarded_tenders', 'المحالة')}</span>
                      <span className={styles['stat-value']}>{stats.AWARDED}</span>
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
                      <p>{t('dashboard.loading_tenders', 'جاري جلب المناقصات...')}</p>
                    </div>
                  ) : filteredTenders.length === 0 ? (
                    <div className={styles['no-data']}>
                      <p>{t('dashboard.no_tenders', 'لا توجد مناقصات حالية')}</p>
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
                          {filteredTenders.map((tender, index) => {
                            const tenderKey = tender.id || tender._id || tender.tender_id || `tender-${index}`;
                            return (
                              <tr key={tenderKey}>
                                <td title={tender.title}>{tender.title || 'بدون عنوان'}</td>
                                <td>{tender.execution_location || tender.location || '-'}</td>
                                <td>
                                  <span className={styles['value-badge']}>
                                    {formatValue(tender.estimated_value || tender.budget)}
                                  </span>{' '}
                                  <span className={styles.currency}>{tender.currency || 'SYP'}</span>
                                </td>
                                <td>
                                  {formatDate(tender.submission_start || tender.created_at)}
                                  <br /> إلى <br />
                                  {formatDate(tender.submission_deadline || tender.end_date)}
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
                            );
                          })}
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