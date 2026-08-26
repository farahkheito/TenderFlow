import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService } from "../services/tenders.service";
import styles from './ReceivedBids.module.css';
import TenderDetailsPage from './TenderDetailsPage';

// البيانات الوهمية التجريبية للعروض المرسى عليها
const MOCK_AWARDED_BIDS = [
  {
    id: 'mock-1',
    vendor_name: "شركة البناء الحديثة",
    tax_number: "SY-98765432",
    tender_number: "TND-2026-001",
    tender_title: "مشروع توريد وتحديث أجهزة الحاسوب",
    awarded_at: "2026-02-15",
    amount: 150000000,
    currency: "SYP",
    bank_guarantee: 7500000,
    execution_period: "90 يوم عمل",
    status: "AWARDED"
  },
  {
    id: 'mock-2',
    vendor_name: "مؤسسة الأمل للتعهدات",
    tax_number: "SY-12345678",
    tender_number: "TND-2026-004",
    tender_title: "صيانة وتأهيل الشبكات الكهربائية",
    awarded_at: "2026-01-20",
    amount: 85000000,
    currency: "SYP",
    bank_guarantee: 4250000,
    execution_period: "45 يوم عمل",
    status: "AWARDED"
  }
];

const getStatusClass = (status) => {
  const s = String(status || '').toUpperCase();
  switch (s) {
    case 'SUBMITTED': return styles.badgeSubmitted;
    case 'UNDER_REVIEW': return styles.badgeReview;
    case 'ACCEPTED': return styles.badgeAccepted;
    case 'REJECTED': return styles.badgeRejected;
    case 'AWARDED': return styles.badgeAwarded;
    default: return '';
  }
};

export default function ReceivedBids() {
  const { t } = useTranslation();

  const [tenders, setTenders] = useState([]);
  const [selectedTenderId, setSelectedTenderId] = useState('ALL_ORG_BIDS');
  const [bids, setBids] = useState([]);

  const [loadingTenders, setLoadingTenders] = useState(false);
  const [loadingBids, setLoadingBids] = useState(false);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedBid, setSelectedBid] = useState(null);

  // حالة التحكم بالنافذة المنبثقة لتفاصيل الترسية
  const [awardedModalData, setAwardedModalData] = useState(null);

  // 1. جلب قائمة المناقصات المتاحة
  useEffect(() => {
    const fetchTenders = async () => {
      setLoadingTenders(true);
      try {
        const result = await tendersService.getAllTenders();
        if (result.success && Array.isArray(result.data)) {
          setTenders(result.data);
        }
      } catch (err) {
        console.error("خطأ في جلب المناقصات:", err);
      } finally {
        setLoadingTenders(false);
      }
    };

    fetchTenders();
  }, []);

  // 2. جلب العروض بناءً على الاختيار
  const fetchBids = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoadingBids(true);
    setError(null);
    try {
      let result;
      if (targetId === 'ALL_ORG_BIDS') {
        result = await tendersService.getAllOrganizationBids();
      } else {
        result = await tendersService.getBidsForTender(targetId);
      }

      if (result.success) {
        setBids(result.data || []);
      } else {
        if (targetId === 'ALL_ORG_BIDS') {
          setError("لا تملك صلاحية العرض الشامل كافة العروض، يرجى اختيار مناقصة معينة من القائمة أعلاه.");
        } else {
          setError(result.message || "فشل جلب العروض لهذه المناقصة");
        }
        setBids([]);
      }
    } catch (err) {
      console.error("خطأ في جلب العروض:", err);
      if (targetId === 'ALL_ORG_BIDS') {
        setError("لا تملك صلاحية العرض الشامل كافة العروض، يرجى اختيار مناقصة معينة من القائمة أعلاه.");
      } else {
        setError("حدث خطأ أثناء جلب العروض");
      }
      setBids([]);
    } finally {
      setLoadingBids(false);
    }
  }, []);

  useEffect(() => {
    fetchBids(selectedTenderId);
  }, [selectedTenderId, fetchBids]);

  const parseBidData = useCallback((bid) => {
    const orgName = 
      bid.vendor?.name || 
      bid.organization?.name || 
      bid.supplier?.name || 
      bid.company?.name || 
      bid.vendor_name || 
      bid.company_name || 
      bid.supplier_name || 
      bid.organization_name || 
      bid.user?.name || 
      bid.created_by?.name || 
      bid.bidder_name ||
      (bid.vendor_id ? `شركة (ID: ${bid.vendor_id})` : null) ||
      'شركة مقدمة';

    const taxNumber = 
      bid.vendor?.tax_number || 
      bid.organization?.tax_number || 
      bid.supplier?.tax_number || 
      bid.company?.tax_number || 
      bid.tax_number || 
      bid.tax_id || 
      null;

    let rawTenderNum = 
      bid.tender?.tender_number || 
      bid.tender?.number || 
      bid.tender_number || 
      bid.tender_code ||
      bid.tender_id ||
      bid.tender;

    let tenderNum = '-';
    if (typeof rawTenderNum === 'object' && rawTenderNum !== null) {
      tenderNum = rawTenderNum.tender_number || rawTenderNum.number || rawTenderNum.id || rawTenderNum._id || '-';
    } else if (rawTenderNum) {
      tenderNum = String(rawTenderNum);
    }

    let rawTenderTitle = 
      bid.tender?.title || 
      bid.tender?.name || 
      bid.tender_title || 
      bid.title;

    let tenderTitle = 'مناقصة عامة';
    if (typeof rawTenderTitle === 'object' && rawTenderTitle !== null) {
      tenderTitle = rawTenderTitle.title || rawTenderTitle.name || 'مناقصة عامة';
    } else if (rawTenderTitle) {
      tenderTitle = String(rawTenderTitle);
    }

    const tId = typeof bid.tender_id === 'object' ? (bid.tender_id?.id || bid.tender_id?._id) : (bid.tender_id || bid.tender?.id || bid.tender?._id);
    if (tId) {
      const foundTender = tenders.find(t => String(t.id || t._id) === String(tId));
      if (foundTender) {
        tenderNum = foundTender.tender_number || foundTender.id || tenderNum;
        tenderTitle = foundTender.title || tenderTitle;
      }
    }

    return {
      orgName,
      taxNumber,
      tenderNum,
      tenderTitle
    };
  }, [tenders]);

  const getStatusText = useCallback((status) => {
    const s = String(status || '').toUpperCase();
    switch (s) {
      case 'SUBMITTED': return t('received_bids.status.submitted', 'عرض جديد');
      case 'UNDER_REVIEW': return t('received_bids.status.under_review', 'قيد التقييم الفني');
      case 'ACCEPTED': return t('received_bids.status.accepted', 'مقبول');
      case 'REJECTED': return t('received_bids.status.rejected', 'مستبعد / غير مؤهل');
      case 'AWARDED': return t('received_bids.status.awarded', 'ترسية');
      default: return status || 'غير محدد';
    }
  }, [t]);

  const handleUpdateTechnicalStatus = useCallback((bidId, newTechStatus) => {
    setBids(prevBids => prevBids.map(b => {
      const currentId = b.id || b._id || b.bid_id;
      if (String(currentId) === String(bidId)) {
        const updatedStatus = newTechStatus === 'FAILED' ? 'REJECTED' : 'UNDER_REVIEW';
        return {
          ...b,
          technicalStatus: newTechStatus,
          status: updatedStatus,
          isFinancialUnsealed: newTechStatus === 'FAILED' ? false : b.isFinancialUnsealed
        };
      }
      return b;
    }));

    setSelectedBid(prev => {
      const currentPrevId = prev?.id || prev?._id || prev?.bid_id;
      if (prev && String(currentPrevId) === String(bidId)) {
        return {
          ...prev,
          technicalStatus: newTechStatus,
          status: newTechStatus === 'FAILED' ? 'REJECTED' : 'UNDER_REVIEW',
          isFinancialUnsealed: newTechStatus === 'FAILED' ? false : prev.isFinancialUnsealed
        };
      }
      return prev;
    });
  }, []);

  const handleUnsealFinancialProposal = useCallback((bidId) => {
    setBids(prevBids => prevBids.map(b => {
      const currentId = b.id || b._id || b.bid_id;
      if (String(currentId) === String(bidId)) {
        return { ...b, isFinancialUnsealed: true, status: 'ACCEPTED' };
      }
      return b;
    }));

    setSelectedBid(prev => {
      const currentPrevId = prev?.id || prev?._id || prev?.bid_id;
      if (prev && String(currentPrevId) === String(bidId)) {
        return { ...prev, isFinancialUnsealed: true, status: 'ACCEPTED' };
      }
      return prev;
    });
  }, []);

  const stats = useMemo(() => {
    const totalBids = bids.length;
    const pendingBids = bids.filter(b => (b.technicalStatus || 'PENDING') === 'PENDING').length;
    const unsealedAmounts = bids
      .filter(b => b.isFinancialUnsealed)
      .map(b => Number(b.amount || b.price || b.total_price || b.proposed_price || 0));
    const maxAmount = unsealedAmounts.length > 0 ? Math.max(...unsealedAmounts) : 0;

    return { totalBids, pendingBids, maxAmount };
  }, [bids]);

  const filteredBids = useMemo(() => {
    return bids.filter(bid => {
      const { orgName, tenderNum, tenderTitle } = parseBidData(bid);

      const matchesSearch =
        orgName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenderNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenderTitle.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter = activeFilter === 'ALL' || String(bid.status).toUpperCase() === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [bids, searchTerm, activeFilter, parseBidData]);

  // دمج العروض الفائزة مع إمكانية البحث الفوري فيها
  const awardedBidsList = useMemo(() => {
    const realAwarded = bids.filter(b => String(b.status).toUpperCase() === 'AWARDED');
    const sourceList = realAwarded.length > 0 ? realAwarded : MOCK_AWARDED_BIDS;

    return sourceList.filter(bid => {
      const { orgName, tenderNum, tenderTitle } = parseBidData(bid);
      return (
        orgName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenderNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenderTitle.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [bids, searchTerm, parseBidData]);

  if (selectedBid) {
    return (
      <TenderDetailsPage
        bid={selectedBid}
        onBack={() => setSelectedBid(null)}
        onUpdateTechnicalStatus={handleUpdateTechnicalStatus}
        onUnsealFinancialProposal={handleUnsealFinancialProposal}
      />
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* 🟢 العنوان والوصف الرئيسي */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>{t('received_bids.page_title', 'إدارة العروض المقدمة والتقييم المشروط')}</h2>
          <p>{t('received_bids.page_subtitle', 'مراجعة العروض الفنية وتقييم الأهلية، وفض العروض المالية للمؤهلين فقط.')}</p>
        </div>
      </div>

      {/* 🟢 نطاق العرض ثري وموجود دائماً */}
      <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label htmlFor="tenderSelect"><strong>نطاق العرض:</strong></label>
        <select
          id="tenderSelect"
          value={selectedTenderId}
          onChange={(e) => setSelectedTenderId(e.target.value)}
          disabled={loadingTenders}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #0284c7', fontWeight: 'bold', minWidth: '280px' }}
        >
          <option value="ALL_ORG_BIDS" style={{ fontWeight: 'bold', color: '#0284c7' }}>
            🌐 جميع عروض المؤسسة (عرض شامل)
          </option>

          <optgroup label="تصفية حسب مناقصة محددة:">
            {tenders.map((tnd) => {
              const tId = tnd.id || tnd._id || tnd.tender_id;
              return (
                <option key={tId} value={tId}>
                  {tnd.tender_number || tnd.id || tnd._id} - {tnd.title || 'بدون عنوان'}
                </option>
              );
            })}
          </optgroup>
        </select>
      </div>

      {/* 🟢 كروت الإحصائيات ظاهرة دائماً */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{t('received_bids.stat_total_bids', 'إجمالي العروض المقدمة')}</span>
          <span className={styles.statValue}>{loadingBids ? '...' : stats.totalBids}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{t('received_bids.stat_pending_bids', 'عروض بانتظار الفحص الفني')}</span>
          <span className={styles.statValue}>{loadingBids ? '...' : stats.pendingBids}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{t('received_bids.stat_highest_amount', 'أعلى قيمة (العروض المفضوضة)')}</span>
          <span className={`${styles.statValue} ${styles.blueText}`}>
            {stats.maxAmount > 0 
              ? `${stats.maxAmount.toLocaleString('en-US')} SYP` 
              : <span>مشمع مغلق 🔒</span>}
          </span>
        </div>
      </div>

      {/* 🟢 شريط البحث والفلترة كامل وظاهر دائماً */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrapper}>
          <input
            type="text"
            placeholder={t('received_bids.search_placeholder', 'ابحث باسم الشركة أو المناقصة...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        
        <div className={styles.filterTabs}>
          <button className={activeFilter === 'ALL' ? styles.activeTab : ''} onClick={() => setActiveFilter('ALL')}>
            {t('received_bids.tab_all', 'جميع العروض')}
          </button>
          <button className={activeFilter === 'SUBMITTED' ? styles.activeTab : ''} onClick={() => setActiveFilter('SUBMITTED')}>
            {t('received_bids.tab_submitted', 'المقدمة حديثاً')}
          </button>
          <button className={activeFilter === 'UNDER_REVIEW' ? styles.activeTab : ''} onClick={() => setActiveFilter('UNDER_REVIEW')}>
            {t('received_bids.tab_under_review', 'قيد التقييم الفني')}
          </button>
          <button className={activeFilter === 'AWARDED_BEST' ? styles.activeTab : ''} onClick={() => setActiveFilter('AWARDED_BEST')}>
            🏆 {t('received_bids.tab_awarded_best', 'العروض الأفضل والمرسى عليها')}
          </button>
        </div>
      </div>

      {/* 🔴 جدول العروض المرسى عليها */}
      {activeFilter === 'AWARDED_BEST' ? (
        <div className={styles.tableContainer}>
          <table className={styles.awardedTable}>
            <thead>
              <tr>
                <th>الجهة الفائزة (المقاول)</th>
                <th>المناقصة المستهدفة</th>
                <th>قيمة العرض الفائز</th>
                <th>تاريخ الترسية</th>
                <th>الحالة</th>
                <th>التفاصيل</th>
              </tr>
            </thead>
            <tbody>
              {awardedBidsList.length === 0 ? (
                <tr>
                  <td colSpan="6" className={styles.noDataCell}>
                    لا توجد عروض مرسى عليها مطابقة للبحث
                  </td>
                </tr>
              ) : (
                awardedBidsList.map((bid, idx) => {
                  const { orgName, taxNumber, tenderNum, tenderTitle } = parseBidData(bid);
                  const awardDate = bid.awarded_at || bid.updated_at || 'غير محدد';
                  const amount = Number(bid.amount || bid.price || 0);

                  return (
                    <tr key={bid.id || bid._id || idx}>
                      <td>
                        <div className={styles.orgInfo}>
                          <span className={styles.orgName}>🏢 {orgName}</span>
                          {taxNumber && <span className={styles.taxNum}>رقم ضريبي: {taxNumber}</span>}
                        </div>
                      </td>
                      <td>
                        <div className={styles.tenderInfo}>
                          <span className={styles.tenderNum}>{tenderNum}</span>
                          <span className={styles.tenderTitle}>{tenderTitle}</span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.winnerAmount}>
                          <span className={styles.amountValue}>
                            {amount > 0 ? amount.toLocaleString('en-US') : 'محتسب في الكشوفات'}
                          </span>
                          <span className={styles.currencyBadge}>{bid.currency || 'SYP'}</span>
                        </div>
                      </td>
                      <td>
                        <span className={styles.dateBadge}>📅 {awardDate}</span>
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles.badgeAwarded}`}>
                          🏆 تم الترسية
                        </span>
                      </td>
                      <td>
                        <button 
                          className={styles.viewDetailsBtn} 
                          onClick={() => setAwardedModalData(bid)}
                        >
                          🔍 التفاصيل
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          {loadingBids && <div style={{ padding: '20px', textAlign: 'center' }}>جاري تحميل العروض...</div>}
          {error && <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>{error}</div>}

          {!loadingBids && !error && (
            <table className={styles.bidsTable}>
              <thead>
                <tr>
                  <th>{t('received_bids.col_submitting_org', 'الجهة المقدمة للعرض')}</th>
                  <th>{t('received_bids.col_target_tender', 'المناقصة المستهدفة')}</th>
                  <th>{t('received_bids.col_tech_eval', 'التقييم الفني')}</th>
                  <th>{t('received_bids.col_financial_amount', 'قيمة العرض المالي')}</th>
                  <th>{t('received_bids.col_bid_status', 'حالة العرض')}</th>
                  <th>{t('received_bids.col_actions', 'الإجراءات')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredBids.length === 0 ? (
                  <tr>
                    <td colSpan="6" className={styles.noDataCell}>
                      {t('received_bids.no_bids_found', 'لا توجد عروض مقدمة حالياً')}
                    </td>
                  </tr>
                ) : (
                  filteredBids.map((bid, idx) => {
                    const bidId = bid.id || bid._id || bid.bid_id || idx;
                    const { orgName, taxNumber, tenderNum, tenderTitle } = parseBidData(bid);
                    const bidAmount = Number(bid.amount || bid.price || bid.total_price || bid.proposed_price || 0);

                    return (
                      <tr key={bidId}>
                        <td>
                          <div className={styles.orgInfo}>
                            <span className={styles.orgName}>{orgName}</span>
                            {taxNumber && (
                              <span className={styles.taxNum}>الرقم الضريبي: {taxNumber}</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className={styles.tenderInfo}>
                            <span className={styles.tenderNum}>{tenderNum}</span>
                            <span className={styles.tenderTitle}>{tenderTitle}</span>
                          </div>
                        </td>
                        <td>
                          {bid.technicalStatus === 'PASSED' && (
                            <span style={{ color: '#059669', fontWeight: 'bold' }}>✓ اجتاز التقييم الفني</span>
                          )}
                          {bid.technicalStatus === 'FAILED' && (
                            <span style={{ color: '#dc2626', fontWeight: 'bold' }}>✕ لم يجتاز الفحص</span>
                          )}
                          {(!bid.technicalStatus || bid.technicalStatus === 'PENDING') && (
                            <span style={{ color: '#d97706', fontWeight: 'bold' }}>⏳ بانتظار التقييم</span>
                          )}
                        </td>
                        <td>
                          {!bid.isFinancialUnsealed ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '4px 8px',
                              backgroundColor: '#f1f5f9',
                              borderRadius: '6px',
                              color: '#64748b',
                              fontSize: '12px',
                              fontWeight: '600'
                            }}>
                              🔒 العرض المالي مغلق
                            </span>
                          ) : (
                            <>
                              <span className={styles.amountValue}>{bidAmount.toLocaleString('en-US')}</span>
                              <span className={styles.currencyBadge}>{bid.currency || 'SYP'}</span>
                            </>
                          )}
                        </td>
                        <td>
                          <span className={`${styles.statusBadge} ${getStatusClass(bid.status)}`}>
                            {getStatusText(bid.status)}
                          </span>
                        </td>
                        <td>
                          <button className={styles.viewDetailsBtn} onClick={() => setSelectedBid(bid)}>
                            {t('received_bids.btn_preview_evaluate', 'معاينة وتقييم')}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 🟢 النافذة المنبثقة (Modal) للتفاصيل */}
      {awardedModalData && (
        <div className={styles.modalOverlay} onClick={() => setAwardedModalData(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>🏆 تفاصيل العرض المرسى عليه</h3>
              <button className={styles.closeBtn} onClick={() => setAwardedModalData(null)}>✕</button>
            </div>

            <div className={styles.modalDetailsGrid}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>الجهة الفائزة:</span>
                <span className={styles.detailValue}>
                  🏢 {parseBidData(awardedModalData).orgName}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>الرقم الضريبي:</span>
                <span className={styles.detailValue}>
                  {parseBidData(awardedModalData).taxNumber || 'غير متوفر'}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>قيمة العرض المالي:</span>
                <span className={styles.detailValue} style={{ color: '#0f766e' }}>
                  💰 {Number(awardedModalData.amount || awardedModalData.price || 0).toLocaleString('en-US')} {awardedModalData.currency || 'SYP'}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>الكفالة البنكية:</span>
                <span className={styles.detailValue}>
                  {awardedModalData.bank_guarantee ? `🏦 ${Number(awardedModalData.bank_guarantee).toLocaleString('en-US')} SYP` : 'مرفقة ✓'}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>مدة التنفيذ:</span>
                <span className={styles.detailValue}>
                  ⏱️ {awardedModalData.execution_period || awardedModalData.duration || 'غير محددة'}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>حالة الكفالة والوثائق:</span>
                <span className={styles.detailValue} style={{ color: '#059669' }}>
                  مستوفاة ومقبولة ✓
                </span>
              </div>
            </div>

            <div style={{ textAlign: 'left', marginTop: '16px' }}>
              <button 
                className={styles.viewDetailsBtn} 
                style={{ background: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }}
                onClick={() => setAwardedModalData(null)}
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}