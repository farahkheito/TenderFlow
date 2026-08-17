import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function BidEvaluationForm({ bid, onSubmit, onCancel }) {
  const { t } = useTranslation();
  const [technicalScore, setTechnicalScore] = useState(bid?.evaluation?.technical_score || '');
  const [decision, setDecision] = useState(bid?.evaluation?.decision || 'PASSED');
  const [notes, setNotes] = useState(bid?.evaluation?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const scoreNum = Number(technicalScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      setError(t('bid_evaluation_form.err_invalid_score'));
      return;
    }

    onSubmit({
      bid_id: bid.id,
      technical_score: scoreNum,
      decision,
      notes,
      evaluated_at: new Date().toISOString()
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
      padding: '12px'
    }}>
      <div style={{
        backgroundColor: '#1E293B',
        borderRadius: '16px',
        border: '1px solid #334155',
        maxWidth: '650px',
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
          padding: '16px 20px',
          backgroundColor: '#0F172A',
          borderBottom: '1px solid #334155',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#38BDF8', fontWeight: 'bold' }}>
              {t('bid_evaluation_form.header_title')}
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#94A3B8' }}>
              {t('bid_evaluation_form.contractor_label')} <strong>{bid?.organization_name}</strong>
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

        <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
          {/* Documents Section */}
          <div style={{
            backgroundColor: '#0F172A',
            borderRadius: '12px',
            padding: '14px',
            marginBottom: '16px',
            border: '1px solid #1E293B'
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: '#E2E8F0' }}>
              {t('bid_evaluation_form.documents_title')}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div style={{
                backgroundColor: '#1E293B',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.2rem' }}>📄</span>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#CBD5E1' }}>
                    {t('bid_evaluation_form.bid_document_title')}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#38BDF8' }}>
                    {t('bid_evaluation_form.bid_document_action')}
                  </div>
                </div>
              </div>

              <div style={{
                backgroundColor: '#1E293B',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.2rem' }}>🏦</span>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#CBD5E1' }}>
                    {t('bid_evaluation_form.bank_guarantee_title')}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#10B981' }}>
                    {t('bid_evaluation_form.bank_guarantee_status')}
                  </div>
                </div>
              </div>
            </div>

            {/* CRITICAL MASKED FINANCIAL ENVELOPE */}
            <div style={{
              marginTop: '12px',
              padding: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px dashed #EF4444',
              borderRadius: '8px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: '0.8rem', color: '#FCA5A5', fontWeight: 'bold' }}>
                {t('bid_evaluation_form.masked_financial_label')}
              </span>
              <span style={{
                fontSize: '0.9rem',
                fontWeight: 'bold',
                color: '#F87171',
                letterSpacing: '2px',
                backgroundColor: '#0F172A',
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid #EF4444'
              }}>
                *** SAR
              </span>
            </div>
          </div>

          {/* Form Fields */}
          {error && (
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.2)',
              color: '#FCA5A5',
              padding: '10px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '0.85rem'
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#CBD5E1', marginBottom: '6px', fontWeight: 'bold' }}>
                {t('bid_evaluation_form.lbl_technical_score')}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={technicalScore}
                onChange={(e) => { setTechnicalScore(e.target.value); setError(''); }}
                placeholder={t('bid_evaluation_form.ph_technical_score')}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#0F172A',
                  border: '1px solid #334155',
                  color: '#FFF',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#CBD5E1', marginBottom: '6px', fontWeight: 'bold' }}>
                {t('bid_evaluation_form.lbl_decision')}
              </label>
              <select
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#0F172A',
                  border: '1px solid #334155',
                  color: '#FFF',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box'
                }}
              >
                <option value="PASSED">{t('bid_evaluation_form.option_passed')}</option>
                <option value="REJECTED">{t('bid_evaluation_form.option_rejected')}</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#CBD5E1', marginBottom: '6px', fontWeight: 'bold' }}>
              {t('bid_evaluation_form.lbl_notes')}
            </label>
            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('bid_evaluation_form.ph_notes')}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: '#0F172A',
                border: '1px solid #334155',
                color: '#FFF',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
                resize: 'vertical'
              }}
            ></textarea>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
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
                fontWeight: 'bold',
                flex: '1 1 120px'
              }}
            >
              {t('bid_evaluation_form.btn_cancel')}
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: '#0EA5E9',
                color: '#FFF',
                border: 'none',
                padding: '10px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
                flex: '1 1 180px'
              }}
            >
              {t('bid_evaluation_form.btn_submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}