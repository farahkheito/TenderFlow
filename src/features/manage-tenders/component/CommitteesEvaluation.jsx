import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import CreateCommittee from './CreateCommittee';
import styles from './CommitteesEvaluation.module.css';

export default function CommitteesEvaluation() {
  const { t } = useTranslation();
  const [isCreating, setIsCreating] = useState(false);

  const [committees, setCommittees] = useState([
    {
      id: 1,
      name: 'Technical Screening & Evaluation Committee - HVAC Systems',
      tender_number: 'TND-2026-001',
      status: 'ACTIVE',
      members: [
        { id: 101, name: 'Eng. Ahmed Al-Qahtani', role: 'Committee Chair' },
        { id: 102, name: 'Dr. Sarah Al-Shammari', role: 'Technical Member' },
        { id: 103, name: 'Eng. Khalid Al-Dossary', role: 'Financial Member' }
      ],
      bids_to_evaluate: [
        { bid_id: 1, organization_name: 'Advanced Contracting Corp', technical_score: 85, evaluation_status: 'PASSED_TECH' },
        { bid_id: 3, organization_name: 'Qimam Al-Emaar Contracting Co.', technical_score: null, evaluation_status: 'UNDER_REVIEW' }
      ]
    }
  ]);

  const [selectedCommittee, setSelectedCommittee] = useState(null);

  // Mock backend options
  const availableTenders = [
    { id: 10, number: 'TND-2026-002', title: 'Renovation & Expansion of Municipal Branch' },
    { id: 11, number: 'TND-2026-003', title: 'Digital Infrastructure Upgrade' }
  ];

  const availableEmployees = [
    { id: 201, name: 'Eng. Sultan Al-Otaibi' },
    { id: 202, name: 'Ms. Noura Al-Fayez' },
    { id: 203, name: 'Dr. Mohammed Al-Mohannadi' }
  ];

  const handleSaveCommittee = (newCommData) => {
    const newCommitteeObj = {
      id: committees.length + 1,
      name: newCommData.name,
      tender_number: newCommData.tender_number,
      status: 'ACTIVE',
      members: newCommData.members,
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
                    {selectedCommittee.members.map(m => (
                      <span key={m.id} className={styles.memberTag}>
                        <strong>{m.name}</strong> ({m.role})
                      </span>
                    ))}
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
                        {selectedCommittee.bids_to_evaluate.map(bid => (
                          <tr key={bid.bid_id}>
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