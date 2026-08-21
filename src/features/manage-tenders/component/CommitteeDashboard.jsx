import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService } from "../../../../services/tenders.service";

// 🚀 Lazy load modal components for Committee Portal
const BidEvaluationForm = lazy(() => import('./BidEvaluationForm'));
const CommitteeDecisionModal = lazy(() => import('./CommitteeDecisionModal'));

const ModalLoader = () => {
  const { t } = useTranslation();
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      color: '#38BDF8'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: '32px',
          height: '32px',
          border: '3px solid rgba(56, 189, 248, 0.2)',
          borderTopColor: '#38BDF8',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 12px auto'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span>{t('committee_dashboard.loading_modal')}</span>
      </div>
    </div>
  );
};

export default function CommitteeDashboard({ onLogout }) {
  const { t } = useTranslation();

  // 🟢 حقول ديناميكية فارغة تماماً من البيانات الوهمية
  const [tenders, setTenders] = useState([]);
  const [bidsMap, setBidsMap] = useState({});
  const [loading, setLoading] = useState(false);

  // State schemas
  const [contracts, setContracts] = useState([]);
  const [activityLogs, setActivityLogs] = useState([
    {
      id: 1,
      action: t('committee_dashboard.log_login_action'),
      user: "committee@company.com",
      timestamp: new Date().toLocaleString()
    }
  ]);

  // Active modals
  const [selectedTender, setSelectedTender] = useState(null);
  const [activeBidForEval, setActiveBidForEval] = useState(null);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [winningBid, setWinningBid] = useState(null);

  // 1. جلب المناقصات الحقيقية الخاصة باللجان من السيرفر
  useEffect(() => {
    const fetchCommitteeTenders = async () => {
      setLoading(true);
      try {
        const result = await tendersService.getAllTenders();
        if (result.success && result.data) {
          setTenders(result.data);
          if (result.data.length > 0) {
            setSelectedTender(result.data[0]);
          }
        }
      } catch (error) {
        console.error("خطأ في جلب مناقصات اللجان:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCommitteeTenders();
  }, []);

  // 2. جلب العروض الحقيقية فور اختيار مناقصة
  useEffect(() => {
    const fetchBidsForTender = async () => {
      if (!selectedTender) return;
      const tenderKey = selectedTender.tender_number || selectedTender.id;
      
      try {
        const result = await tendersService.getBidsForTender(selectedTender.id || selectedTender._id);
        if (result.success) {
          setBidsMap(prev => ({
            ...prev,
            [tenderKey]: result.data || []
          }));
        }
      } catch (error) {
        console.error("خطأ في جلب العروض للمناقصة:", error);
      }
    };

    fetchBidsForTender();
  }, [selectedTender]);

  // ⚡ Memoized activity logger
  const logActivity = useCallback((actionText) => {
    setActivityLogs(prev => [
      {
        id: prev.length + 1,
        action: actionText,
        user: "committee@company.com",
        timestamp: new Date().toLocaleString()
      },
      ...prev
    ]);
  }, []);

  // Step 2: Handle saving individual evaluation
  const handleSaveEvaluation = useCallback((evalData) => {
    if (!selectedTender) return;
    const tenderKey = selectedTender.tender_number || selectedTender.id;
    setBidsMap(prev => {
      const currentBids = prev[tenderKey] || [];
      const updatedBids = currentBids.map(b => {
        if ((b.id || b._id) === evalData.bid_id) {
          return {
            ...b,
            evaluation: evalData,
            technical_score: evalData.technical_score,
            decision: evalData.decision
          };
        }
        return b;
      });
      return { ...prev, [tenderKey]: updatedBids };
    });

    logActivity(
      t('committee_dashboard.log_eval_saved', {
        score: evalData.technical_score,
        decision: evalData.decision,
        tenderNo: tenderKey
      })
    );
    setActiveBidForEval(null);
  }, [selectedTender, logActivity, t]);

  // Step 3: Handle committee chair final approval
  const handleApproveChairDecision = useCallback((decisionData) => {
    logActivity(
      t('committee_dashboard.log_chair_approved', {
        tenderNo: decisionData.tender_number
      })
    );
    setShowDecisionModal(false);
    alert(t('committee_dashboard.alert_decision_approved'));
  }, [logActivity, t]);

  // Step 4: Handle Contract Awarding
  const handleIssueContract = useCallback(() => {
    if (!winningBid || !selectedTender) return;

    const tenderKey = selectedTender.tender_number || selectedTender.id;
    const newContract = {
      contract_id: `CTR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      tender_number: tenderKey,
      contractor_name: winningBid.organization?.name || winningBid.company_name || winningBid.organization_name,
      amount: winningBid.amount || winningBid.financial_amount || 0,
      currency: selectedTender.currency || 'SAR',
      created_at: new Date().toLocaleDateString(),
      status: "ISSUED"
    };

    setContracts(prev => [newContract, ...prev]);

    // Transition tender status to AWARDED
    setTenders(prev => prev.map(t => {
      if ((t.tender_number || t.id) === tenderKey) {
        return { ...t, status: "AWARDED" };
      }
      return t;
    }));

    logActivity(
      t('committee_dashboard.log_awarded', {
        tenderNo: tenderKey,
        contractId: newContract.contract_id,
        contractor: newContract.contractor_name
      })
    );
    setShowAwardModal(false);
    setWinningBid(null);
    alert(`${t('committee_dashboard.alert_contract_issued')} ${newContract.contract_id}`);
  }, [winningBid, selectedTender, logActivity, t]);

  // ⚡ Computed active bids derived with useMemo
  const activeBids = useMemo(() => {
    if (!selectedTender) return [];
    const tenderKey = selectedTender.tender_number || selectedTender.id;
    return bidsMap[tenderKey] || [];
  }, [selectedTender, bidsMap]);

  const activeEvaluatingCount = useMemo(() => {
    return tenders.filter(t => t.status === 'EVALUATING' || t.status === 'OPEN').length;
  }, [tenders]);

  return (
    <div style={{
      backgroundColor: '#0F172A',
      minHeight: '100vh',
      color: '#F8FAFC',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '0 0 40px 0'
    }}>
      {/* Dedicated Isolated Header */}
      <header style={{
        backgroundColor: '#1E293B',
        borderBottom: '1px solid #334155',
        padding: '16px 20px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '14px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: '#0EA5E9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.3rem',
            fontWeight: 'bold',
            color: '#FFF',
            flexShrink: 0
          }}>
            🏛️
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: '#F8FAFC', fontWeight: 'bold' }}>
              {t('committee_dashboard.header_title')}
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
              {t('committee_dashboard.evaluator_info')}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{
            backgroundColor: 'rgba(14, 165, 233, 0.15)',
            color: '#38BDF8',
            border: '1px solid #0EA5E9',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: 'bold'
          }}>
            {t('committee_dashboard.secure_environment_badge')}
          </span>

          <button
            onClick={onLogout}
            style={{
              backgroundColor: '#DC2626',
              color: '#FFF',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {t('committee_dashboard.btn_logout')}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ maxWidth: '1280px', margin: '20px auto', padding: '0 16px' }}>

        {/* Top Info Banner */}
        <div style={{
          backgroundColor: '#1E293B',
          borderRadius: '16px',
          border: '1px solid #334155',
          padding: '18px 20px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '14px'
        }}>
          <div>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', color: '#38BDF8' }}>
              {t('committee_dashboard.banner_title')}
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94A3B8' }}>
              {t('committee_dashboard.banner_desc')}
            </p>
          </div>
          <div>
            <span style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#10B981' }}>
              {activeEvaluatingCount}
            </span>
            <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
              {t('committee_dashboard.active_tenders_count_label')}
            </div>
          </div>
        </div>

        {/* Tenders Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

          {/* List of EVALUATING Tenders */}
          <div>
            <h4 style={{ margin: '0 0 16px 0', color: '#CBD5E1', fontSize: '1rem' }}>
              {t('committee_dashboard.tenders_section_title')}
            </h4>
            {loading ? (
              <div style={{ color: '#94A3B8', padding: '20px', textAlign: 'center' }}>جاري تحميل المناقصات...</div>
            ) : tenders.length === 0 ? (
              <div style={{ backgroundColor: '#1E293B', padding: '32px', textAlign: 'center', borderRadius: '12px', color: '#94A3B8' }}>
                {t('committee_dashboard.no_tenders_msg')}
              </div>
            ) : (
              tenders.map((tender) => {
                const tenderIdKey = tender.id || tender._id;
                const isSelected = selectedTender && (selectedTender.id || selectedTender._id) === tenderIdKey;
                const isAwarded = tender.status === 'AWARDED';
                return (
                  <div
                    key={tenderIdKey}
                    onClick={() => setSelectedTender(tender)}
                    style={{
                      backgroundColor: isSelected ? '#1E293B' : '#0F172A',
                      border: `2px solid ${isSelected ? '#0EA5E9' : '#1E293B'}`,
                      borderRadius: '14px',
                      padding: '20px',
                      marginBottom: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#38BDF8' }}>
                        {tender.tender_number || tenderIdKey}
                      </span>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        backgroundColor: isAwarded ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: isAwarded ? '#34D399' : '#FBBF24'
                      }}>
                        {isAwarded ? t('committee_dashboard.status_awarded') : t('committee_dashboard.status_evaluating')}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', color: '#FFF' }}>
                      {tender.title}
                    </h4>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#94A3B8', lineHeight: '1.4' }}>
                      {tender.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748B' }}>
                      <span>👥 {tender.committee_name || 'لجنة التقييم'}</span>
                      <span>⏱️ {tender.execution_period || '-'}</span>
                    </div>
                  </div>
                );
              })
            )}

            {/* Contracts Schema Table */}
            {contracts.length > 0 && (
              <div style={{
                marginTop: '32px',
                backgroundColor: '#1E293B',
                borderRadius: '14px',
                border: '1px solid #334155',
                padding: '20px'
              }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#34D399', fontSize: '0.95rem' }}>
                  {t('committee_dashboard.contracts_section_title')}
                </h4>
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: '#94A3B8', borderBottom: '1px solid #334155' }}>
                      <th style={{ padding: '8px' }}>{t('committee_dashboard.col_contract_id')}</th>
                      <th style={{ padding: '8px' }}>{t('committee_dashboard.col_contractor')}</th>
                      <th style={{ padding: '8px' }}>{t('committee_dashboard.col_amount')}</th>
                      <th style={{ padding: '8px' }}>{t('committee_dashboard.col_date')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contracts.map(c => (
                      <tr key={c.contract_id} style={{ borderBottom: '1px solid #0F172A' }}>
                        <td style={{ padding: '8px', color: '#38BDF8', fontWeight: 'bold' }}>{c.contract_id}</td>
                        <td style={{ padding: '8px', color: '#FFF' }}>{c.contractor_name}</td>
                        <td style={{ padding: '8px', color: '#34D399' }}>{c.amount.toLocaleString()} {c.currency}</td>
                        <td style={{ padding: '8px', color: '#94A3B8' }}>{c.created_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Activity Log Schema */}
            <div style={{
              marginTop: '24px',
              backgroundColor: '#1E293B',
              borderRadius: '14px',
              border: '1px solid #334155',
              padding: '20px'
            }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#FBBF24', fontSize: '0.95rem' }}>
                {t('committee_dashboard.activity_log_title')}
              </h4>
              <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                {activityLogs.map(log => (
                  <div key={log.id} style={{
                    fontSize: '0.75rem',
                    padding: '6px 0',
                    borderBottom: '1px solid #334155',
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: '#CBD5E1'
                  }}>
                    <span>{log.action}</span>
                    <span style={{ color: '#64748B' }}>{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Detail Evaluation Panel for Selected Tender */}
          {selectedTender && (
            <div style={{
              backgroundColor: '#1E293B',
              borderRadius: '16px',
              border: '1px solid #334155',
              padding: '24px',
              height: 'fit-content'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#FFF' }}>
                  {t('committee_dashboard.bids_panel_title')} {selectedTender.tender_number || selectedTender.id}
                </h3>
                <button
                  onClick={() => setShowDecisionModal(true)}
                  style={{
                    backgroundColor: '#10B981',
                    color: '#FFF',
                    border: 'none',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 'bold'
                  }}
                >
                  {t('committee_dashboard.btn_chair_report')}
                </button>
              </div>

              {activeBids.length === 0 ? (
                <div style={{ color: '#94A3B8', textAlign: 'center', padding: '20px' }}>
                  لا توجد عروض مسجلة لهذه المناقصة حالياً.
                </div>
              ) : (
                activeBids.map(bid => {
                  const bidIdKey = bid.id || bid._id;
                  const hasEval = !!bid.evaluation;
                  const orgName = bid.organization?.name || bid.company_name || bid.organization_name || 'جهة غير معرفة';

                  return (
                    <div key={bidIdKey} style={{
                      backgroundColor: '#0F172A',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      padding: '16px',
                      marginBottom: '16px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#38BDF8' }}>
                          {orgName}
                        </h4>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          backgroundColor: hasEval ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          color: hasEval ? '#34D399' : '#F87171'
                        }}>
                          {hasEval 
                            ? `${t('committee_dashboard.status_evaluated')} (${bid.evaluation.technical_score}/100)` 
                            : t('committee_dashboard.status_pending_eval')}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', color: '#94A3B8', marginBottom: '12px' }}>
                        <div>{t('committee_dashboard.label_tech_offer')} {bid.bid_document || 'العرض_الفني.pdf'}</div>
                        <div>{t('committee_dashboard.label_bank_guarantee')} {bid.bank_guarantee || 'الضمان_المالي.pdf'}</div>
                      </div>

                      {/* MASKED Financial Envelope Banner */}
                      <div style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px dashed #EF4444',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '12px',
                        fontSize: '0.8rem'
                      }}>
                        <span style={{ color: '#FCA5A5' }}>{t('committee_dashboard.masked_financial_label')}</span>
                        <strong style={{ color: '#F87171', letterSpacing: '2px' }}>*** SAR</strong>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => setActiveBidForEval(bid)}
                          style={{
                            backgroundColor: '#0EA5E9',
                            color: '#FFF',
                            border: 'none',
                            padding: '6px 14px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 'bold'
                          }}
                        >
                          {hasEval 
                            ? t('committee_dashboard.btn_edit_eval') 
                            : t('committee_dashboard.btn_start_eval')}
                        </button>

                        {hasEval && selectedTender.status === 'EVALUATING' && (
                          <button
                            onClick={() => { setWinningBid(bid); setShowAwardModal(true); }}
                            style={{
                              backgroundColor: '#059669',
                              color: '#FFF',
                              border: 'none',
                              padding: '6px 14px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.8rem',
                              fontWeight: 'bold'
                            }}
                          >
                            {t('committee_dashboard.btn_award_contract')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </main>

      {/* Step 2 Modal: Individual Bid Evaluation Form */}
      <Suspense fallback={<ModalLoader />}>
        {activeBidForEval && (
          <BidEvaluationForm
            bid={activeBidForEval}
            onSubmit={handleSaveEvaluation}
            onCancel={() => setActiveBidForEval(null)}
          />
        )}

        {/* Step 3 Modal: Committee Chair Decision & Automatic Unsealing */}
        {showDecisionModal && selectedTender && (
          <CommitteeDecisionModal
            tender={selectedTender}
            bids={activeBids}
            onApproveDecision={handleApproveChairDecision}
            onCancel={() => setShowDecisionModal(false)}
          />
        )}
      </Suspense>

      {/* Step 4 Modal: Awarding & Contract Generation */}
      {showAwardModal && winningBid && selectedTender && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#1E293B',
            borderRadius: '16px',
            border: '1px solid #334155',
            padding: '24px',
            maxWidth: '500px',
            width: '90%',
            color: '#FFF'
          }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#34D399', fontSize: '1.1rem' }}>
              {t('committee_dashboard.award_modal_title')}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#CBD5E1', lineHeight: '1.5' }}>
              {t('committee_dashboard.award_modal_body_1')} <strong>{selectedTender.tender_number || selectedTender.id}</strong> {t('committee_dashboard.award_modal_body_2')}
              <br />
              <strong style={{ color: '#38BDF8' }}>{winningBid.organization?.name || winningBid.company_name || winningBid.organization_name}</strong>
              <br />
              {t('committee_dashboard.award_modal_body_3')} <strong>{(winningBid.amount || winningBid.financial_amount || 0).toLocaleString()} {selectedTender.currency || 'SAR'}</strong>.
            </p>
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowAwardModal(false)}
                style={{ backgroundColor: '#334155', color: '#94A3B8', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}
              >
                {t('committee_dashboard.btn_cancel')}
              </button>
              <button
                onClick={handleIssueContract}
                style={{ backgroundColor: '#10B981', color: '#FFF', border: 'none', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                {t('committee_dashboard.btn_issue_contract')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}