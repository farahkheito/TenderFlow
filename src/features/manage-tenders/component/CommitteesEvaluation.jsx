import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { tendersService } from "../../../../services/tenders.service";
import CreateCommittee from './CreateCommittee';
import styles from './CommitteesEvaluation.module.css';

export default function CommitteesEvaluation() {
  const { t } = useTranslation();
  const [isCreating, setIsCreating] = useState(false);

  // 🟢 مصفوفات فارغة تماماً بدون أي بيانات وهمية
  const [committees, setCommittees] = useState([]);
  const [selectedCommittee, setSelectedCommittee] = useState(null);
  const [availableTenders, setAvailableTenders] = useState([]);
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. جلب المناقصات المتاحة وتشكيل اللجان بناءً عليها
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const tendersRes = await tendersService.getAllTenders();
        if (tendersRes.success && tendersRes.data) {
          setAvailableTenders(tendersRes.data);

          // توليد لجان ديناميكية بناءً على المناقصات الحقيقية
          const realCommittees = tendersRes.data.map((tender, idx) => ({
            id: tender.id || tender._id || idx + 1,
            name: `لجنة تقييم ${tender.title}`,
            tender_number: tender.tender_number || tender.id,
            tender_id: tender.id || tender._id,
            status: 'ACTIVE',
            members: tender.committee_members || [],
            bids_to_evaluate: []
          }));

          setCommittees(realCommittees);
          if (realCommittees.length > 0) {
            setSelectedCommittee(realCommittees[0]);
          }
        }
      } catch (err) {
        console.error("خطأ في جلب بيانات اللجان والمناقصات:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // 2. جلب العروض الحقيقية للجنة المحددة
  useEffect(() => {
    const fetchBidsForCommittee = async () => {
      if (!selectedCommittee || !selectedCommittee.tender_id) return;

      try {
        const bidsRes = await tendersService.getBidsForTender(selectedCommittee.tender_id);
        if (bidsRes.success) {
          const formattedBids = (bidsRes.data || []).map(b => ({
            bid_id: b.id || b._id,
            organization_name: b.organization?.name || b.company_name || 'شركة غير معرفة',
            technical_score: b.technicalScore || b.technical_score || null,
            evaluation_status: b.technicalStatus === 'PASSED' ? 'PASSED_TECH' :
                               b.technicalStatus === 'FAILED' ? 'REJECTED_TECH' : 'UNDER_REVIEW'
          }));

          setSelectedCommittee(prev => ({
            ...prev,
            bids_to_evaluate: formattedBids
          }));
        }
      } catch (error) {
        console.error("خطأ في جلب عروض اللجنة:", error);
      }
    };

    fetchBidsForCommittee();
  }, [selectedCommittee?.tender_id]);

  const handleSaveCommittee = (newCommData) => {
    const newCommitteeObj = {
      id: committees.length + 1,
      name: newCommData.name,
      tender_number: newCommData.tender_number,
      tender_id: newCommData.tender_id,
      status: 'ACTIVE',
      members: newCommData.members || [],
      bids_to_evaluate: []
    };

    setCommittees(prev => [...prev, newCommitteeObj]);
    alert(t('committees_evaluation.alert_success'));
    setIsCreating(false);
  };

  return (
    <div className={styles.wrapper}>
      {/* Fixed Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>{isCreating ? t('committees_evaluation.title_create') : t('committees_evaluation.title_main')}</h2>
          <p>{isCreating ? t('committees_evaluation.subtitle_create') : t('committees_evaluation.subtitle_main')}</p>
        </div>
        {!isCreating && (
          <button className={styles.createBtn} onClick={() => setIsCreating(true)}>
            {t('committees_evaluation.btn_create_committee')}
          </button>
        )}
      </div>

      {isCreating ? (
        <CreateCommittee 
          availableTenders={availableTenders}
          availableEmployees={availableEmployees}
          onSave={handleSaveCommittee}
          onCancel={() => setIsCreating(false)}
        />
      ) : (
        <div className={styles.mainGrid}>
          <div className={styles.cardZone}>
            <h3>{t('committees_evaluation.sec_existing_committees')}</h3>
            {loading ? (
              <p style={{ color: '#64748b' }}>جاري تحميل اللجان...</p>
            ) : committees.length === 0 ? (
              <p style={{ color: '#64748b' }}>لا توجد لجان تقييم حالياً.</p>
            ) : (
              <div className={styles.committeesList}>
                {committees.map(comm => (
                  <div 
                    key={comm.id} 
                    className={`${styles.committeeCard} ${selectedCommittee?.id === comm.id ? styles.selectedCard : ''}`}
                    onClick={() => setSelectedCommittee(comm)}
                  >
                    <div className={styles.cardHeader}>
                      <h4>{comm.name}</h4>
                      <span className={styles.activeBadge}>{t('committees_evaluation.badge_active')}</span>
                    </div>
                    <p className={styles.tenderRef}>{t('committees_evaluation.lbl_target_tender')} <strong>{comm.tender_number}</strong></p>
                    <div className={styles.cardFooter}>
                      <span>{t('committees_evaluation.lbl_members_count', { count: comm.members.length })}</span>
                      <span>{t('committees_evaluation.lbl_bids_count', { count: comm.bids_to_evaluate.length })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.detailZone}>
            {selectedCommittee ? (
              <div className={styles.detailContent}>
                <div className={styles.detailTitleBar}>
                  <h3>{selectedCommittee.name}</h3>
                  <p>{t('committees_evaluation.lbl_target_tender')} {selectedCommittee.tender_number}</p>
                </div>

                <div className={styles.membersSection}>
                  <h5>{t('committees_evaluation.lbl_assigned_members')}</h5>
                  <div className={styles.membersTags}>
                    {selectedCommittee.members.length === 0 ? (
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>لم يتم تعيين أعضاء بعد</span>
                    ) : (
                      selectedCommittee.members.map((m, idx) => (
                        <span key={m.id || idx} className={styles.memberTag}>
                          <strong>{m.name}</strong> ({m.role || 'عضو'})
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className={styles.bidsSection}>
                  <h5>{t('committees_evaluation.lbl_bids_status')}</h5>
                  {selectedCommittee.bids_to_evaluate.length === 0 ? (
                    <p className={styles.noBidsText}>{t('committees_evaluation.no_bids')}</p>
                  ) : (
                    <table className={styles.evalTable}>
                      <thead>
                        <tr>
                          <th>{t('committees_evaluation.col_org_name')}</th>
                          <th>{t('committees_evaluation.col_tech_score')}</th>
                          <th>{t('committees_evaluation.col_status')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedCommittee.bids_to_evaluate.map((bid, idx) => (
                          <tr key={bid.bid_id || idx}>
                            <td>{bid.organization_name}</td>
                            <td className={styles.scoreCell}>
                              {bid.technical_score !== null ? (
                                <span className={bid.technical_score >= 70 ? styles.successScore : styles.failScore}>
                                  {bid.technical_score} / 100
                                </span>
                              ) : (
                                <span className={styles.neutralScore}>{t('committees_evaluation.pending_score')}</span>
                              )}
                            </td>
                            <td>
                              <span className={`${styles.evalStatusBadge} ${
                                bid.evaluation_status === 'PASSED_TECH' ? styles.badgePassed :
                                bid.evaluation_status === 'REJECTED_TECH' ? styles.badgeFailed : styles.badgePending
                              }`}>
                                {bid.evaluation_status === 'PASSED_TECH' ? t('received_bids.tech_passed') :
                                 bid.evaluation_status === 'REJECTED_TECH' ? t('received_bids.tech_failed') : t('received_bids.status.under_review')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>{t('committees_evaluation.select_prompt')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}