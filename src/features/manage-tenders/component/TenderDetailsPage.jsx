import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './TenderDetailsPage.module.css';

export default function TenderDetailsPage({ 
  bid, 
  onBack, 
  onUpdateTechnicalStatus, 
  onUnsealFinancialProposal 
}) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const getDocTypeBadgeLabel = useCallback((type) => {
    switch (type) {
      case 'Technical Proposal': return t('tender_details.doc_type_technical');
      case 'Financial Proposal': return t('tender_details.doc_type_financial');
      default: return t('tender_details.doc_type_legal');
    }
  }, [t]);

  if (!bid) return null;

  return (
    <div className={styles.pageWrapper}>
      {/* Top Bar Navigation */}
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>
          {isRtl ? '➔ ' : '➔ '}{t('tender_details.btn_return')}
        </button>
        <div className={styles.pageHeader}>
          <h2>{t('tender_details.bid_details_title', { name: bid.organization.name })}</h2>
          <p>
            {t('tender_details.tender_sub_info', { 
              title: bid.tender.title, 
              number: bid.tender.tender_number 
            })}
          </p>
        </div>
      </div>

      {/* Evaluation Control Card */}
      <div className={`${styles.card} ${styles.evalCard}`}>
        <h3 className={styles.cardTitle}>{t('tender_details.sec_eval_title')}</h3>
        <div className={styles.controlGrid}>
          <div className={styles.controlGroup}>
            <label>{t('tender_details.lbl_tech_decision')}</label>
            <select 
              value={bid.technicalStatus} 
              onChange={(e) => onUpdateTechnicalStatus(bid.id, e.target.value)}
              className={styles.selectInput}
            >
              <option value="PENDING">{t('tender_details.opt_tech_pending')}</option>
              <option value="PASSED">{t('tender_details.opt_tech_passed')}</option>
              <option value="FAILED">{t('tender_details.opt_tech_failed')}</option>
            </select>
          </div>

          <div className={styles.controlGroup}>
            <label>{t('tender_details.lbl_financial_status')}</label>
            {bid.isFinancialUnsealed ? (
              <span className={styles.statusText} style={{ color: '#059669' }}>
                {t('tender_details.financial_unsealed_msg', {
                  amount: bid.amount.toLocaleString(),
                  currency: bid.currency
                })}
              </span>
            ) : bid.technicalStatus === 'PASSED' ? (
              <button 
                onClick={() => onUnsealFinancialProposal(bid.id)}
                className={styles.unsealBtn}
              >
                {t('tender_details.btn_unseal_now')}
              </button>
            ) : (
              <span className={styles.statusText} style={{ color: '#94a3b8' }}>
                {t('tender_details.financial_locked_msg')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Guarantee Card */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>{t('tender_details.sec_guarantee_title')}</h3>
        <div className={styles.guaranteeGrid}>
          <div className={styles.guaranteeItem}>
            <label>{t('tender_details.lbl_guarantee_num')}</label>
            <span>{bid.guarantee.number}</span>
          </div>
          <div className={styles.guaranteeItem}>
            <label>{t('tender_details.lbl_guarantee_amount')}</label>
            <span className={styles.gAmount}>{bid.guarantee.amount.toLocaleString()} {bid.currency}</span>
          </div>
          <div className={styles.guaranteeItem}>
            <label>{t('tender_details.lbl_issuing_bank')}</label>
            <span>{bid.guarantee.bank}</span>
          </div>
          <div className={styles.guaranteeItem}>
            <label>{t('tender_details.lbl_expiry_date')}</label>
            <span>{bid.guarantee.expiry_date}</span>
          </div>
        </div>
      </div>

      {/* Documents Card */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>{t('tender_details.sec_docs_title')}</h3>
        <div className={styles.docsList}>
          {bid.documents.map((doc, idx) => {
            const isFinancialLocked = doc.type === 'Financial Proposal' && !bid.isFinancialUnsealed;

            return (
              <div key={idx} className={styles.docRow}>
                <div className={styles.docTypeZone}>
                  <span className={styles.docTypeBadge}>
                    {getDocTypeBadgeLabel(doc.type)}
                  </span>
                  <span className={styles.docName}>{doc.name}</span>
                </div>
                <button 
                  className={styles.downloadBtn} 
                  disabled={isFinancialLocked}
                  onClick={() => alert(t('tender_details.download_alert', { name: doc.name }))}
                  style={isFinancialLocked ? {
                    borderColor: '#cbd5e1',
                    color: '#94a3b8',
                    backgroundColor: '#f8fafc',
                    cursor: 'not-allowed'
                  } : {}}
                >
                  {isFinancialLocked 
                    ? t('tender_details.btn_download_encrypted') 
                    : t('tender_details.btn_download_doc')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}