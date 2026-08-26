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

const formatValue = (value) => new Intl.NumberFormat('en-US').format(value || 0);

const formatDate = (dateString) => {
  if (!dateString) return '-';
  try {
    return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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
  const [activeTableTab, setActiveTableTab] = useState('ALL'); // 'ALL' | 'BIDS' | 'AWARDED'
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

  const toggleMobileSidebar = useCallback(() => setMobileSidebarOpen(prev => !prev), []);
  const closeMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);

  const fetchTenders = useCallback(async () => {
    setLoading(true);
    const result = await tendersService.getAllTenders();
    if (result.success) setTenders(result.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTenders(); }, [fetchTenders]);

  useEffect(() => {
    tendersService.getOrgDetails().then((result) => {
      if (result.success) setOrgDetails(result.data);
    });
  }, []);

  useEffect(() => {
    const handleHashChange = () => setCurrentView(window.location.hash || '#dashboard');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const stats = useMemo(() => {
    return tenders.reduce((acc, current) => {
      const s = String(current?.status ?? '').toUpperCase();
      if (acc[s] !== undefined) acc[s] += 1;
      return acc;
    }, { DRAFT: 0, PUBLISHED: 0, EVALUATING: 0, AWARDED: 0 });
  }, [tenders]);

  const totalValue = useMemo(() => {
    return tenders.reduce((sum, item) => sum + (Number(item.estimated_value || item.budget) || 0), 0);
  }, [tenders]);

  const upcomingDeadlines = useMemo(() => {
    return tenders.filter(t => t.submission_deadline || t.end_date).slice(0, 3);
  }, [tenders]);

  // استخراج أحدث المناقصات التي تمت ترسيتها (العروض الفائزة)
  const awardedTenders = useMemo(() => {
    return tenders.filter(t => String(t.status || '').toUpperCase() === 'AWARDED').slice(0, 2);
  }, [tenders]);

  // تصفية البيانات حسب التبويب النشط والبحث
  const filteredTenders = useMemo(() => {
    let list = tenders;

    if (activeTableTab === 'AWARDED') {
      list = tenders.filter(t => String(t.status || '').toUpperCase() === 'AWARDED');
    } else if (activeTableTab === 'BIDS') {
      list = tenders.filter(t => ['PUBLISHED', 'EVALUATING'].includes(String(t.status || '').toUpperCase()));
    }

    const term = searchTerm.trim().toLowerCase();
    if (!term) return list;

    return list.filter(t =>
      (t.title || '').toLowerCase().includes(term) ||
      (t.description || '').toLowerCase().includes(term) ||
      (t.execution_location || t.location || '').toLowerCase().includes(term) ||
      (t.winning_vendor || t.awarded_company || '').toLowerCase().includes(term)
    );
  }, [searchTerm, tenders, activeTableTab]);

  const handleViewDetails = (tender) => {
    const normalized = { ...tender, id: tender.id || tender._id || tender.tender_id };
    setSelectedTender(normalized);
    localStorage.setItem('selectedTender', JSON.stringify(normalized));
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
          onNavigate={(view) => { if (view === 'COMPANY_PROFILE') window.location.hash = '#company-profile'; }}
          currentView={currentView === '#company-profile' ? 'COMPANY_PROFILE' : currentView}
          onLogout={onLogout}
          onToggleMobileSidebar={toggleMobileSidebar}
        />

        <main className={styles['content-scrollable']}>
          <Suspense fallback={<TabLoader />}>
            {currentView === '#detail' ? (
              <Detail tender={selectedTender} onBack={() => { window.location.hash = '#dashboard'; }} onDataChange={fetchTenders} />
            ) : currentView === '#new-tender' ? (
              <CreateTender onAddTender={() => fetchTenders()} existingCount={tenders.length} onCancel={() => { window.location.hash = '#dashboard'; }} />
            ) : currentView === '#received-bids' ? (
              <ReceivedBids />
            ) : currentView === '#committees' ? (
              <CommitteesEvaluation />
            ) : currentView === '#company-profile' ? (
              <CompanyProfile initialData={orgDetails} onSave={() => { window.location.hash = '#dashboard'; }} />
            ) : currentView === '#settings' ? (
              <SettingsPage />
            ) : (
              <>
                {/* 🟢 البنار المالي العلوي */}
                <section className={styles['financial-banner']}>
                  <div>
                    <span className={styles['banner-subtitle']}>إجمالي حجم الميزانيات المعتمدة</span>
                    <div className={styles['banner-amount']}>
                      <span className={styles['banner-currency']}>SYP </span>
                      {formatValue(totalValue)}
                    </div>
                    <div className={styles['banner-tags']}>
                      <span className={styles['banner-tag']}>المناقصات النشطة: {stats.PUBLISHED + stats.EVALUATING}</span>
                      <span className={styles['banner-tag-success']}>نسبة الترسية: {tenders.length ? Math.round((stats.AWARDED / tenders.length) * 100) : 0}%</span>
                    </div>
                  </div>
                  <div className={styles['banner-chart-preview']}>
                    <div className={styles['chart-bar-group']}>
                      <span className={styles['bar-label']}>المنشورة</span>
                      <div className={styles['bar-track']}><div className={styles['bar-fill-published']} style={{ width: `${tenders.length ? (stats.PUBLISHED / tenders.length) * 100 : 0}%` }}></div></div>
                    </div>
                    <div className={styles['chart-bar-group']}>
                      <span className={styles['bar-label']}>التقييم</span>
                      <div className={styles['bar-track']}><div className={styles['bar-fill-evaluating']} style={{ width: `${tenders.length ? (stats.EVALUATING / tenders.length) * 100 : 0}%` }}></div></div>
                    </div>
                    <div className={styles['chart-bar-group']}>
                      <span className={styles['bar-label']}>المحالة</span>
                      <div className={styles['bar-track']}><div className={styles['bar-fill-awarded']} style={{ width: `${tenders.length ? (stats.AWARDED / tenders.length) * 100 : 0}%` }}></div></div>
                    </div>
                  </div>
                </section>

                {/* 🟢 بطاقات العدادات */}
                <section className={styles['stats-grid']}>
                  <div className={`${styles['stat-card']} ${styles['stat-draft']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>مسودات جاهزة</span>
                      <span className={styles['stat-value']}>{stats.DRAFT}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-published']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>المناقصات المنشورة</span>
                      <span className={styles['stat-value']}>{stats.PUBLISHED}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-evaluating']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>قيد التقييم</span>
                      <span className={styles['stat-value']}>{stats.EVALUATING}</span>
                    </div>
                  </div>
                  <div className={`${styles['stat-card']} ${styles['stat-awarded']}`}>
                    <div className={styles['stat-content']}>
                      <span className={styles['stat-label']}>المناقصات المترسية</span>
                      <span className={styles['stat-value']}>{stats.AWARDED}</span>
                    </div>
                  </div>
                </section>

                {/* 🟢 تقسيم المحتوى بين الجدول التفاعلي والمواعيد الجانبية */}
                <div className={styles['dashboard-split-layout']}>
                  <section className={styles['table-section']}>
                    <div className={styles['table-header-row']}>
                      <div>
                        <h3>متابعة المناقصات والعروض</h3>
                        <span className={styles['table-sub-title']}>إدارة الطروحات، العروض المقدمة، ونتائج الترسية</span>
                      </div>

                      {/* تبويبات التصفية التفاعلية */}
                      <div className={styles['table-tabs']}>
                        <button
                          className={`${styles['tab-btn']} ${activeTableTab === 'ALL' ? styles['tab-btn-active'] : ''}`}
                          onClick={() => setActiveTableTab('ALL')}
                        >
                          جميع المناقصات
                        </button>
                        <button
                          className={`${styles['tab-btn']} ${activeTableTab === 'BIDS' ? styles['tab-btn-active'] : ''}`}
                          onClick={() => setActiveTableTab('BIDS')}
                        >
                          العروض قيد التقييم
                        </button>
                        <button
                          className={`${styles['tab-btn']} ${activeTableTab === 'AWARDED' ? styles['tab-btn-active'] : ''}`}
                          onClick={() => setActiveTableTab('AWARDED')}
                        >
                          🏆 العروض الفائزة
                        </button>
                      </div>

                      <div className={styles['search-wrapper']}>
                        <input
                          type="text"
                          placeholder="ابحث بالعنوان أو الشركات..."
                          className={styles['search-input']}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>

                    {loading ? (
                      <div className={styles['loader-container']}>
                        <div className={styles.spinner}></div>
                        <p>{t('dashboard.loading_tenders', 'جاري جلب البيانات...')}</p>
                      </div>
                    ) : filteredTenders.length === 0 ? (
                      <div className={styles['no-data']}>
                        <p>{t('dashboard.no_tenders', 'لا توجد عناصر مطابقة للبحث')}</p>
                      </div>
                    ) : (
                      <div className={styles['table-container']}>
                        <table className={styles['tenders-table']}>
                          <thead>
                            <tr>
                              <th>العنوان</th>
                              <th>{activeTableTab === 'AWARDED' ? 'الشركة الفائزة' : 'مكان التنفيذ'}</th>
                              <th>{activeTableTab === 'AWARDED' ? 'قيمة العقد الفائز' : 'القيمة التقديرية'}</th>
                              <th>تاريخ التقديم/الانتهاء</th>
                              <th>الحالة</th>
                              <th>الإجراءات</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredTenders.map((tender, index) => (
                              <tr key={tender.id || tender._id || tender.tender_id || index}>
                                <td className={styles['tender-title-cell']} title={tender.title}>{tender.title || 'بدون عنوان'}</td>
                                <td>
                                  {activeTableTab === 'AWARDED'
                                    ? (tender.winning_vendor || tender.awarded_company || 'شركة الإنشاءات المتحدّة')
                                    : (tender.execution_location || tender.location || '-')}
                                </td>
                                <td>
                                  <span className={styles['value-badge']}>
                                    {formatValue(tender.winning_amount || tender.estimated_value || tender.budget)}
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
                                    className={styles['action-btn']}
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

                  {/* 🟢 قسم المواعيد والعروض الفائزة الجانبي */}
                  <div className={styles['side-widget-section']}>
                    {/* بطاقة أحدث العروض الفائزة */}
                    <div className={styles['widget-card']}>
                      <div className={styles['widget-title']}>
                        <span>🏆 أحدث الترسيات (العروض الفائزة)</span>
                      </div>
                      {awardedTenders.length === 0 ? (
                        <span className={styles['no-deadlines']}>لا توجد عقود مترسية حديثاً</span>
                      ) : (
                        awardedTenders.map((item, idx) => (
                          <div className={styles['winner-card']} key={idx}>
                            <div className={styles['winner-card-header']}>
                              <span className={styles['winner-tag']}>فائز بالترسية</span>
                              <button
                                className={styles['action-btn']}
                                style={{ padding: '2px 8px', fontSize: '11px' }}
                                onClick={() => handleViewDetails(item)}
                              >
                                العرض
                              </button>
                            </div>
                            <h5 className={styles['winner-title']}>{item.title}</h5>
                            <div className={styles['winner-company']}>
                              الشركة: {item.winning_vendor || item.awarded_company || 'شركة الإنشاءات المتحدّة'}
                            </div>
                            <div className={styles['winner-amount']}>
                              قيمة العرض: <span className={styles['winner-amount-span']}>{formatValue(item.winning_amount || item.estimated_value)} SYP</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* بطاقة المواعيد النهائية */}
                    <div className={styles['widget-card']}>
                      <div className={styles['widget-title']}>أقرب المواعيد النهائية</div>
                      <div className={styles['deadlines-list']}>
                        {upcomingDeadlines.length === 0 ? (
                          <span className={styles['no-deadlines']}>لا توجد مواعيد قريبة</span>
                        ) : (
                          upcomingDeadlines.map((item, idx) => (
                            <div className={styles['deadline-item']} key={idx}>
                              <div className={styles['deadline-info']}>
                                <h6>{item.title}</h6>
                                <span>ينتهي في: {formatDate(item.submission_deadline || item.end_date)}</span>
                              </div>
                              <span className={styles['deadline-badge']}>عاجل</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}