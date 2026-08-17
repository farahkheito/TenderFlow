import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function CommitteeDecisionModal({ tender, bids, onApproveDecision, onCancel }) {
  const { t } = useTranslation();
  const [chairNotes, setChairNotes] = useState('');
  const [isUnsealed, setIsUnsealed] = useState(false);

  // Calculate average technical score for each bid
  const evaluatedBids = bids.map(bid => {
    const scores = bid.evaluations ? bid.evaluations.map(e => e.technical_score) : [];
    const avgScore = scores.length > 0 
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : (bid.technical_score !== undefined ? bid.technical_score : 0);
    
    // Automatic qualification if avgScore >= 70 or explicitly PASSED
    const isPassed = bid.decision === 'PASSED' || avgScore >= 70;
    
    return {
      ...bid,
      avg_score: avgScore,
      final_qualification: isPassed ? 'PASSED' : 'REJECTED'
    };
  });

  const handleToggleUnseal = () => {
    setIsUnsealed(!isUnsealed);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    onApproveDecision({
      tender_number: tender.tender_number,
      chair_notes: chairNotes,
      evaluated_bids: evaluatedBids,
      approved_at: new Date().toISOString()
    });
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      fontFamily: 'inherit',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#1E293B',
        borderRadius: '16px',
        border: '1px solid #334155',
        maxWidth: '850px',
        width: '100%',
        maxHeight: '90vh',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        color: '#F8FAFC',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          backgroundColor: '#0F172A',
          borderBottom: '1px solid #334155',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#10B981', fontWeight: 'bold' }}>
              {t('committee_decision_modal.header_title')}
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#94A3B8' }}>
              {t('committee_decision_modal.tender_label')} <strong>{tender?.tender_number} - {tender?.title}</strong>
            </p>
          </div>
          <button 
            onClick={onCancel}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              fontSize: '1.4rem',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>

          {/* Automatic Unsealing Notice */}
          <div style={{
            backgroundColor: isUnsealed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
            border: `1px solid ${isUnsealed ? '#10B981' : '#F59E0B'}`,
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{
                fontSize: '0.95rem',
                fontWeight: 'bold',
                color: isUnsealed ? '#34D399' : '#FBBF24',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {isUnsealed 
                  ? t('committee_decision_modal.unsealed_status') 
                  : t('committee_decision_modal.sealed_status')}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '4px' }}>
                {t('committee_decision_modal.unseal_hint')}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleUnseal}
              style={{
                backgroundColor: isUnsealed ? '#047857' : '#D97706',
                color: '#FFF',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '0.85rem'
              }}
            >
              {isUnsealed 
                ? t('committee_decision_modal.btn_reseal') 
                : t('committee_decision_modal.btn_unseal')}
            </button>
          </div>

          {/* Consolidated Bids Table */}
          <h4 style={{ margin: '0 0 12px 0', fontSize: '0.95rem', color: '#CBD5E1' }}>
            {t('committee_decision_modal.table_title')}
          </h4>
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', marginBottom: '20px' }}>
            <table style={{
              width: '100%',
              minWidth: '600px',
              borderCollapse: 'collapse',
              backgroundColor: '#0F172A',
              borderRadius: '8px',
              overflow: 'hidden',
              fontSize: '0.85rem'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#1E293B', color: '#94A3B8' }}>
                  <th style={{ padding: '12px', borderBottom: '1px solid #334155' }}>
                    {t('committee_decision_modal.col_contractor')}
                  </th>
                  <th style={{ padding: '12px', borderBottom: '1px solid #334155' }}>
                    {t('committee_decision_modal.col_avg_tech_score')}
                  </th>
                  <th style={{ padding: '12px', borderBottom: '1px solid #334155' }}>
                    {t('committee_decision_modal.col_tech_result')}
                  </th>
                  <th style={{ padding: '12px', borderBottom: '1px solid #334155' }}>
                    {t('committee_decision_modal.col_financial_envelope')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {evaluatedBids.map((bid) => {
                  const isQualified = bid.final_qualification === 'PASSED';
                  return (
                    <tr key={bid.id} style={{ borderBottom: '1px solid #1E293B' }}>
                      <td style={{ padding: '12px', fontWeight: 'bold', color: '#FFF' }}>
                        {bid.organization_name}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          backgroundColor: '#1E293B',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontWeight: 'bold',
                          color: bid.avg_score >= 70 ? '#34D399' : '#F87171'
                        }}>
                          {bid.avg_score} / 100
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          backgroundColor: isQualified ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          color: isQualified ? '#34D399' : '#F87171'
                        }}>
                          {isQualified 
                            ? t('committee_decision_modal.qualified') 
                            : t('committee_decision_modal.disqualified')}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {isUnsealed && isQualified ? (
                          <span style={{
                            color: '#34D399',
                            fontWeight: 'bold',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px solid #10B981'
                          }}>
                            {bid.financial_amount ? bid.financial_amount.toLocaleString() : '1,250,000'} SAR
                          </span>
                        ) : (
                          <span style={{
                            color: '#F87171',
                            fontWeight: 'bold',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px dashed #EF4444',
                            letterSpacing: '2px'
                          }}>
                            *** SAR {isQualified && !isUnsealed 
                              ? t('committee_decision_modal.unseal_action_prompt') 
                              : t('committee_decision_modal.hidden_disqualified_prompt')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Chair Approval Notes */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#CBD5E1', marginBottom: '6px', fontWeight: 'bold' }}>
              {t('committee_decision_modal.lbl_chair_notes')}
            </label>
            <textarea
              rows="3"
              value={chairNotes}
              onChange={(e) => setChairNotes(e.target.value)}
              placeholder={t('committee_decision_modal.ph_chair_notes')}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: '#0F172A',
                border: '1px solid #334155',
                color: '#FFF',
                fontSize: '0.9rem',
                boxSizing: 'border-box'
              }}
            ></textarea>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '16px 24px',
          backgroundColor: '#0F172A',
          borderTop: '1px solid #334155',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              backgroundColor: '#334155',
              color: '#94A3B8',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {t('committee_decision_modal.btn_cancel')}
          </button>
          <button
            type="button"
            onClick={handleFinalSubmit}
            style={{
              backgroundColor: '#10B981',
              color: '#FFF',
              border: 'none',
              padding: '10px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
            }}
          >
            {t('committee_decision_modal.btn_approve_submit')}
          </button>
        </div>
      </div>
    </div>
  );
}