import React from 'react';
import styles from './TenderDetailsPage.module.css';

export default function TenderDetailsPage({ 
  bid, 
  onBack, 
  onUpdateTechnicalStatus, 
  onUnsealFinancialProposal 
}) {
  if (!bid) return null;

  return (
    <div className={styles.pageWrapper}>
      {/* Top Bar Navigation */}
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>
          ➔ Return to Bids List
        </button>
        <div className={styles.pageHeader}>
          <h2>Bid Details: {bid.organization.name}</h2>
          <p>Tender: {bid.tender.title} ({bid.tender.tender_number})</p>
        </div>
      </div>

      {/* Evaluation Control Card */}
      <div className={`${styles.card} ${styles.evalCard}`}>
        <h3 className={styles.cardTitle}>⚙️ Technical Evaluation & Financial Unsealing</h3>
        <div className={styles.controlGrid}>
          <div className={styles.controlGroup}>
            <label>Technical Evaluation Decision:</label>
            <select 
              value={bid.technicalStatus} 
              onChange={(e) => onUpdateTechnicalStatus(bid.id, e.target.value)}
              className={styles.selectInput}
            >
              <option value="PENDING">⏳ Pending Technical Screening</option>
              <option value="PASSED">✓ Technical Passed (Qualified for Financial Phase)</option>
              <option value="FAILED">✕ Non-Compliant (Technically Disqualified)</option>
            </select>
          </div>

          <div className={styles.controlGroup}>
            <label>Financial Envelope Status:</label>
            {bid.isFinancialUnsealed ? (
              <span className={styles.statusText} style={{ color: '#059669' }}>
                🔓 Financial Envelope Unsealed (Amount: {bid.amount.toLocaleString()} {bid.currency})
              </span>
            ) : bid.technicalStatus === 'PASSED' ? (
              <button 
                onClick={() => onUnsealFinancialProposal(bid.id)}
                className={styles.unsealBtn}
              >
                🔓 Unseal Financial Envelope Now
              </button>
            ) : (
              <span className={styles.statusText} style={{ color: '#94a3b8' }}>
                🔒 Technical acceptance required to unseal financial envelope
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Guarantee Card */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>📋 Bid Guarantee & Bank Bond (BID_GUARANTEE)</h3>
        <div className={styles.guaranteeGrid}>
          <div className={styles.guaranteeItem}>
            <label>Bank Guarantee Number</label>
            <span>{bid.guarantee.number}</span>
          </div>
          <div className={styles.guaranteeItem}>
            <label>Guarantee Amount</label>
            <span className={styles.gAmount}>{bid.guarantee.amount.toLocaleString()} {bid.currency}</span>
          </div>
          <div className={styles.guaranteeItem}>
            <label>Issuing Bank</label>
            <span>{bid.guarantee.bank}</span>
          </div>
          <div className={styles.guaranteeItem}>
            <label>Expiry Date</label>
            <span>{bid.guarantee.expiry_date}</span>
          </div>
        </div>
      </div>

      {/* Documents Card */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>📂 Attached Documents & Proposals (BID_DOCUMENT)</h3>
        <div className={styles.docsList}>
          {bid.documents.map((doc, idx) => {
            const isFinancialLocked = doc.type === 'Financial Proposal' && !bid.isFinancialUnsealed;

            return (
              <div key={idx} className={styles.docRow}>
                <div className={styles.docTypeZone}>
                  <span className={styles.docTypeBadge}>
                    {doc.type === 'Technical Proposal' ? 'Technical Proposal' : 
                     doc.type === 'Financial Proposal' ? 'Financial Proposal' : 'Legal Documents'}
                  </span>
                  <span className={styles.docName}>{doc.name}</span>
                </div>
                <button 
                  className={styles.downloadBtn} 
                  disabled={isFinancialLocked}
                  onClick={() => alert(`Downloading file: ${doc.name}`)}
                  style={isFinancialLocked ? {
                    borderColor: '#cbd5e1',
                    color: '#94a3b8',
                    backgroundColor: '#f8fafc',
                    cursor: 'not-allowed'
                  } : {}}
                >
                  {isFinancialLocked ? '🔒 Encrypted (Awaiting Technical Report)' : 'Download Document'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}