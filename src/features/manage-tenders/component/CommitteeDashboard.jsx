import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react';

// 🚀 Lazy load modal components for Committee Portal
const BidEvaluationForm = lazy(() => import('./BidEvaluationForm'));
const CommitteeDecisionModal = lazy(() => import('./CommitteeDecisionModal'));

const ModalLoader = () => (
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
      <span>جاري تحميل النموذج...</span>
    </div>
  </div>
);

export default function CommitteeDashboard({ onLogout }) {
  // Tenders assigned to this committee member with status EVALUATING
  const [tenders, setTenders] = useState([
    {
      id: 2,
      tender_number: "TND-2026-002",
      title: "تأهيل وتطوير البنية التحتية البرمجية للمنصة",
      description: "تطوير الأنظمة الخلفية وقواعد البيانات وترحيل الخدمات إلى البنية السحابية الهجينة لضمان الأمان والسرعة.",
      estimated_value: 3200000,
      currency: "SAR",
      execution_period: "8 أشهر",
      status: "EVALUATING",
      committee_name: "لجنة الفرز والتقييم الفني والمالي - تكنولوجيا المعلومات",
      assigned_role: "رئيس اللجنة"
    },
    {
      id: 6,
      tender_number: "TND-2026-006",
      title: "توريد وتشغيل نظام الحماية السيبرانية للمركز الرئيسي",
      description: "تأمين الجدران النارية المتقدمة وأجهزة كشف التسلل الرقمي وقواعد البيانات.",
      estimated_value: 1800000,
      currency: "SAR",
      execution_period: "6 أشهر",
      status: "EVALUATING",
      committee_name: "لجنة التقييم الفني للمشاريع التقنية",
      assigned_role: "عضو تقييم فني"
    }
  ]);

  // Initial mock bids for evaluation
  const [bidsMap, setBidsMap] = useState({
    "TND-2026-002": [
      {
        id: 101,
        organization_name: "شركة التقنيات المتقدمة للحلول الرقمية",
        bid_document: "TECHNICAL_OFFER_V1.pdf",
        bank_guarantee: "GUARANTEE_BANK_SA_99.pdf",
        financial_amount: 2950000,
        evaluation: null
      },
      {
        id: 102,
        organization_name: "مؤسسة الرؤية السحابية لتقنية المعلومات",
        bid_document: "TECHNICAL_OFFER_CLOUD.pdf",
        bank_guarantee: "GUARANTEE_BANK_NCB_44.pdf",
        financial_amount: 3100000,
        evaluation: null
      }
    ],
    "TND-2026-006": [
      {
        id: 201,
        organization_name: "شركة الأمان السيبراني الشامل",
        bid_document: "CYBER_PROPOSAL.pdf",
        bank_guarantee: "BANK_GUARANTEE_CYBER.pdf",
        financial_amount: 1750000,
        evaluation: null
      }
    ]
  });

  // State schemas
  const [contracts, setContracts] = useState([]);
  const [activityLogs, setActivityLogs] = useState([
    {
      id: 1,
      action: "تسجيل دخول عضو لجنة التقييم",
      user: "committee@company.com",
      timestamp: new Date().toLocaleString('ar-SA')
    }
  ]);

  // Active modals
  const [selectedTender, setSelectedTender] = useState(null);
  const [activeBidForEval, setActiveBidForEval] = useState(null);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [winningBid, setWinningBid] = useState(null);

  // ⚡ Memoized activity logger
  const logActivity = useCallback((actionText) => {
    setActivityLogs(prev => [
      {
        id: prev.length + 1,
        action: actionText,
        user: "committee@company.com",
        timestamp: new Date().toLocaleString('ar-SA')
      },
      ...prev
    ]);
  }, []);

  // Step 2: Handle saving individual evaluation
  const handleSaveEvaluation = useCallback((evalData) => {
    if (!selectedTender) return;
    setBidsMap(prev => {
      const currentBids = prev[selectedTender.tender_number] || [];
      const updatedBids = currentBids.map(b => {
        if (b.id === evalData.bid_id) {
          return {
            ...b,
            evaluation: evalData,
            technical_score: evalData.technical_score,
            decision: evalData.decision
          };
        }
        return b;
      });
      return { ...prev, [selectedTender.tender_number]: updatedBids };
    });

    logActivity(`توثيق التقييم الفني للمقاول (درجة: ${evalData.technical_score}، قرار: ${evalData.decision}) للمناقصة ${selectedTender.tender_number}`);
    setActiveBidForEval(null);
  }, [selectedTender, logActivity]);

  // Step 3: Handle committee chair final approval
  const handleApproveChairDecision = useCallback((decisionData) => {
    logActivity(`اعتماد التقرير الموحد وفك العروض المالية للعروض المؤهلة للمناقصة ${decisionData.tender_number}`);
    setShowDecisionModal(false);
    alert('تم اعتماد قرار لجنة التقييم وفك المظاريف المالية للمقاولين المؤهلين بنجاح!');
  }, [logActivity]);

  // Step 4: Handle Contract Awarding
  const handleIssueContract = useCallback(() => {
    if (!winningBid || !selectedTender) return;

    const newContract = {
      contract_id: `CTR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      tender_number: selectedTender.tender_number,
      contractor_name: winningBid.organization_name,
      amount: winningBid.financial_amount,
      currency: selectedTender.currency,
      created_at: new Date().toLocaleDateString('ar-SA'),
      status: "ISSUED"
    };

    setContracts(prev => [newContract, ...prev]);

    // Transition tender status to AWARDED
    setTenders(prev => prev.map(t => {
      if (t.tender_number === selectedTender.tender_number) {
        return { ...t, status: "AWARDED" };
      }
      return t;
    }));

    logActivity(`ترسية المناقصة ${selectedTender.tender_number} وإصدار العقد الرسمية برقم ${newContract.contract_id} للمقاول ${winningBid.organization_name}`);
    setShowAwardModal(false);
    setWinningBid(null);
    alert(`تم إصدار العقد وتوثيقه بنجاح! رقم العقد: ${newContract.contract_id}`);
  }, [winningBid, selectedTender, logActivity]);

  // ⚡ Computed active bids derived with useMemo
  const activeBids = useMemo(() => {
    return selectedTender ? (bidsMap[selectedTender.tender_number] || []) : [];
  }, [selectedTender, bidsMap]);

  const activeEvaluatingCount = useMemo(() => {
    return tenders.filter(t => t.status === 'EVALUATING').length;
  }, [tenders]);

  return (
    <div style={{
      backgroundColor: '#0F172A',
      minHeight: '100vh',
      color: '#F8FAFC',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      direction: 'rtl',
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
              منظومة تقييم اللجان المستقلة (Committee Portal)
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
              المقيم: committee@company.com • صفة العضوية: رئيس / عضو لجنة الفرز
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
            🛡️ بيئة تقييم فني مشفرة ومستقلة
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
            🚪 تسجيل الخروج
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
              📋 المناقصات قيد الفرز والتقييم (EVALUATING)
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94A3B8' }}>
              يرجى تقييم العروض الفنية بدقة. يظل العرض المالي مشفراً ومحجوباً تلقائياً حتى مرحلة اعتماد القرار والفك الآلي للمظاريف.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#10B981' }}>
              {activeEvaluatingCount}
            </span>
            <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>مناقصات نشطة للمراجعة</div>
          </div>
        </div>

        {/* Tenders Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

          {/* List of EVALUATING Tenders */}
          <div>
            <h4 style={{ margin: '0 0 16px 0', color: '#CBD5E1', fontSize: '1rem' }}>
              المناقصات المسندة للجنة:
            </h4>
            {tenders.length === 0 ? (
              <div style={{ backgroundColor: '#1E293B', padding: '32px', textAlign: 'center', borderRadius: '12px', color: '#94A3B8' }}>
                لا توجد مناقصات بانتظار التقييم حالياً.
              </div>
            ) : (
              tenders.map((tender) => {
                const isSelected = selectedTender?.id === tender.id;
                const isAwarded = tender.status === 'AWARDED';
                return (
                  <div
                    key={tender.id}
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
                        {tender.tender_number}
                      </span>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        backgroundColor: isAwarded ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: isAwarded ? '#34D399' : '#FBBF24'
                      }}>
                        {isAwarded ? 'تمت الترسية (AWARDED)' : 'قيد التقييم (EVALUATING)'}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', color: '#FFF' }}>
                      {tender.title}
                    </h4>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#94A3B8', lineHeight: '1.4' }}>
                      {tender.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748B' }}>
                      <span>👥 {tender.committee_name}</span>
                      <span>⏱️ {tender.execution_period}</span>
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
                  📜 عقود المناقصات الموثقة (CONTRACT Schema):
                </h4>
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: '#94A3B8', textAlign: 'right', borderBottom: '1px solid #334155' }}>
                      <th style={{ padding: '8px' }}>رقم العقد</th>
                      <th style={{ padding: '8px' }}>المقاول الفائز</th>
                      <th style={{ padding: '8px' }}>القيمة</th>
                      <th style={{ padding: '8px' }}>التاريخ</th>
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
                📜 سجل التدقيق والأنشطة (ACTIVITY_LOG):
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
                  عروض المقاولين للمناقصة: {selectedTender.tender_number}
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
                  🏛️ محضر قرار رئيس اللجنة
                </button>
              </div>

              {activeBids.map(bid => {
                const hasEval = !!bid.evaluation;
                return (
                  <div key={bid.id} style={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    border: '1px solid #334155',
                    padding: '16px',
                    marginBottom: '16px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#38BDF8' }}>
                        {bid.organization_name}
                      </h4>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        backgroundColor: hasEval ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                        color: hasEval ? '#34D399' : '#F87171'
                      }}>
                        {hasEval ? `تم التقييم (${bid.evaluation.technical_score}/100)` : 'بانتظار التقييم'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', color: '#94A3B8', marginBottom: '12px' }}>
                      <div>📄 العرض الفني: {bid.bid_document}</div>
                      <div>🏦 الضمان البنكي: {bid.bank_guarantee}</div>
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
                      <span style={{ color: '#FCA5A5' }}>🔒 العرض المالي (مغلق ومحجوب للمقيم الفني):</span>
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
                        📝 {hasEval ? 'تعديل التقييم الفني' : 'بدء التقييم الفني'}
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
                          🏆 ترسية وإصدار عقد
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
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
          zIndex: 9999,
          direction: 'rtl'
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
              🏆 تأكيد الترسية وإصدار عقد رسمي (CONTRACT Schema)
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#CBD5E1', lineHeight: '1.5' }}>
              أنت على وشك ترسية المناقصة <strong>{selectedTender.tender_number}</strong> على المقاول الفائز:
              <br />
              <strong style={{ color: '#38BDF8' }}>{winningBid.organization_name}</strong>
              <br />
              بمبلغ إجمالي قدره: <strong>{winningBid.financial_amount.toLocaleString()} {selectedTender.currency}</strong>.
            </p>
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowAwardModal(false)}
                style={{ backgroundColor: '#334155', color: '#94A3B8', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}
              >
                إلغاء
              </button>
              <button
                onClick={handleIssueContract}
                style={{ backgroundColor: '#10B981', color: '#FFF', border: 'none', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                اصدار وثيقة العقد وتوثيق الترسية ✍️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
