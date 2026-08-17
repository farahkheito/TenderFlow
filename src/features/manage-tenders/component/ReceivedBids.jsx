import React, { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './ReceivedBids.module.css';
import TenderDetailsPage from './TenderDetailsPage';

const getStatusClass = (status) => {
  switch (status) {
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

  const getStatusText = useCallback((status) => {
    switch (status) {
      case 'SUBMITTED': return t('received_bids.status.submitted');
      case 'UNDER_REVIEW': return t('received_bids.status.under_review');
      case 'ACCEPTED': return t('received_bids.status.accepted');
      case 'REJECTED': return t('received_bids.status.rejected');
      case 'AWARDED': return t('received_bids.status.awarded');
      default: return status;
    }
  }, [t]);

  const [bids, setBids] = useState([
    {
      id: 1,
      organization: { name: 'Advanced Contracting Corp', tax_number: '310245987100003' },
      tender: { tender_number: 'TND-2026-001', title: 'Central HVAC Supply & Installation' },
      amount: 450000,
      currency: 'SAR',
      status: 'UNDER_REVIEW',
      technicalStatus: 'PASSED',
      isFinancialUnsealed: false,
      documents: [
        { type: 'Technical Proposal', name: 'Technical_Proposal_Advanced.pdf' },
        { type: 'Financial Proposal', name: 'Financial_Proposal_Advanced.pdf' },
        { type: 'Legal Documents', name: 'Legal_Documents.pdf' }
      ],
      guarantee: {
        number: 'BG-2026-8891',
        amount: 22500,
        bank: 'Al Rajhi Bank',
        expiry_date: '2026-12-31'
      }
    },
    {
      id: 2,
      organization: { name: 'Binaa Al-Sharq Construction', tax_number: '300478951200003' },
      tender: { tender_number: 'TND-2026-002', title: 'Renovation & Expansion of Municipal Branch' },
      amount: 1250000,
      currency: 'SAR',
      status: 'SUBMITTED',
      technicalStatus: 'PENDING',
      isFinancialUnsealed: false,
      documents: [
        { type: 'Technical Proposal', name: 'Technical_Proposal_Sharq.pdf' },
        { type: 'Financial Proposal', name: 'BOQ_Price_Schedule.pdf' },
        { type: 'Legal Documents', name: 'Commercial_Register.pdf' }
      ],
      guarantee: {
        number: 'BG-9921-A7',
        amount: 62500,
        bank: 'BSFF Bank',
        expiry_date: '2027-03-15'
      }
    },
    {
      id: 3,
      organization: { name: 'Al-Amal General Contracting Group', tax_number: '300998877600003' },
      tender: { tender_number: 'TND-2026-001', title: 'Central HVAC Supply & Installation' },
      amount: 390000,
      currency: 'SAR',
      status: 'REJECTED',
      technicalStatus: 'FAILED',
      isFinancialUnsealed: false,
      documents: [
        { type: 'Technical Proposal', name: 'Technical_Proposal_Amal.pdf' },
        { type: 'Financial Proposal', name: 'Financial_Proposal_Amal.pdf' }
      ],
      guarantee: {
        number: 'BG-1122-C3',
        amount: 19500,
        bank: 'Arab National Bank',
        expiry_date: '2026-11-30'
      }
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedBid, setSelectedBid] = useState(null);

  const handleUpdateTechnicalStatus = useCallback((bidId, newTechStatus) => {
    setBids(prevBids => prevBids.map(b => {
      if (b.id === bidId) {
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
      if (prev && prev.id === bidId) {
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
      if (b.id === bidId) {
        return { ...b, isFinancialUnsealed: true, status: 'ACCEPTED' };
      }
      return b;
    }));

    setSelectedBid(prev => {
      if (prev && prev.id === bidId) {
        return { ...prev, isFinancialUnsealed: true, status: 'ACCEPTED' };
      }
      return prev;
    });
  }, []);

  const stats = useMemo(() => {
    const totalBids = bids.length;
    const pendingBids = bids.filter(b => b.technicalStatus === 'PENDING').length;
    const unsealedAmounts = bids.filter(b => b.isFinancialUnsealed).map(b => b.amount);
    const maxAmount = unsealedAmounts.length > 0 ? Math.max(...unsealedAmounts) : 0;

    return { totalBids, pendingBids, maxAmount };
  }, [bids]);

  const filteredBids = useMemo(() => {
    return bids.filter(bid => {
      const matchesSearch =
        bid.organization.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bid.tender.tender_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bid.tender.title.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter = activeFilter === 'ALL' || bid.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [bids, searchTerm, activeFilter]);

  const handleBackFromDetails = useCallback(() => {
    setSelectedBid(null);
  }, []);

  if (selectedBid) {
    return (
      <TenderDetailsPage
        bid={selectedBid}
        onBack={handleBackFromDetails}
        onUpdateTechnicalStatus={handleUpdateTechnicalStatus}
        onUnsealFinancialProposal={handleUnsealFinancialProposal}
      />
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>{t('received_bids.page_title')}</h2>
          <p>{t('received_bids.page_subtitle')}</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{t('received_bids.stat_total_bids')}</span>
          <span className={styles.statValue}>{stats.totalBids}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{t('received_bids.stat_pending_bids')}</span>
          <span className={styles.statValue}>{stats.pendingBids}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{t('received_bids.stat_highest_amount')}</span>
          <span className={`${styles.statValue} ${styles.blueText}`}>
            {stats.maxAmount > 0 ? `${stats.maxAmount.toLocaleString()} SAR` : t('received_bids.sealed')}
          </span>
        </div>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.searchWrapper}>
          <input
            type="text"
            placeholder={t('received_bids.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.filterTabs}>
          <button className={activeFilter === 'ALL' ? styles.activeTab : ''} onClick={() => setActiveFilter('ALL')}>
            {t('received_bids.tab_all')}
          </button>
          <button className={activeFilter === 'SUBMITTED' ? styles.activeTab : ''} onClick={() => setActiveFilter('SUBMITTED')}>
            {t('received_bids.tab_submitted')}
          </button>
          <button className={activeFilter === 'UNDER_REVIEW' ? styles.activeTab : ''} onClick={() => setActiveFilter('UNDER_REVIEW')}>
            {t('received_bids.tab_under_review')}
          </button>
          <button className={activeFilter === 'ACCEPTED' ? styles.activeTab : ''} onClick={() => setActiveFilter('ACCEPTED')}>
            {t('received_bids.tab_accepted')}
          </button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.bidsTable}>
          <thead>
            <tr>
              <th>{t('received_bids.col_submitting_org')}</th>
              <th>{t('received_bids.col_target_tender')}</th>
              <th>{t('received_bids.col_tech_eval')}</th>
              <th>{t('received_bids.col_financial_amount')}</th>
              <th>{t('received_bids.col_bid_status')}</th>
              <th>{t('received_bids.col_actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredBids.length === 0 ? (
              <tr>
                <td colSpan="6" className={styles.noDataCell}>
                  {t('received_bids.no_bids_found')}
                </td>
              </tr>
            ) : (
              filteredBids.map((bid) => (
                <tr key={bid.id}>
                  <td>
                    <div className={styles.orgInfo}>
                      <span className={styles.orgName}>{bid.organization.name}</span>
                      <span className={styles.taxNum}>
                        {t('received_bids.tax_id_label', { tax: bid.organization.tax_number })}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className={styles.tenderInfo}>
                      <span className={styles.tenderNum}>{bid.tender.tender_number}</span>
                      <span className={styles.tenderTitle}>{bid.tender.title}</span>
                    </div>
                  </td>
                  <td>
                    {bid.technicalStatus === 'PASSED' && (
                      <span style={{ color: '#059669', fontWeight: 'bold' }}>
                        {t('received_bids.tech_passed')}
                      </span>
                    )}
                    {bid.technicalStatus === 'FAILED' && (
                      <span style={{ color: '#dc2626', fontWeight: 'bold' }}>
                        {t('received_bids.tech_failed')}
                      </span>
                    )}
                    {bid.technicalStatus === 'PENDING' && (
                      <span style={{ color: '#d97706', fontWeight: 'bold' }}>
                        {t('received_bids.tech_pending')}
                      </span>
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
                        {t('received_bids.financial_sealed')}
                      </span>
                    ) : (
                      <>
                        <span className={styles.amountValue}>{bid.amount.toLocaleString()}</span>
                        <span className={styles.currencyBadge}>{bid.currency}</span>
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
                      {t('received_bids.btn_preview_evaluate')}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}