import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { mockAwardedBids } from './mockAwardedBids';
import styles from './BestAwardedBids.module.css';

export default function BestAwardedBids() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith('ar');

  // 1. Calculate KPI Metrics dynamically from mockAwardedBids
  const stats = useMemo(() => {
    if (!mockAwardedBids.length) {
      return { totalContracts: 0, avgSavings: 0, highestTech: 0 };
    }

    const totalContracts = mockAwardedBids.length;

    const totalSavings = mockAwardedBids.reduce((acc, b) => acc + (b.savingsPercentage || 0), 0);
    const avgSavings = (totalSavings / totalContracts).toFixed(2);

    const techScores = mockAwardedBids.map(b => b.technicalScore || 0);
    const highestTech = Math.max(...techScores).toFixed(1);

    return { totalContracts, avgSavings, highestTech };
  }, []);

  return (
    <div className={styles.container}>
      {/* 1. Summary KPI Cards */}
      <div className={styles.kpiGrid}>
        {/* KPI: Total Contracts */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconWrapper}>🏆</div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{t('received_bids.kpi_total_awarded', 'إجمالي العقود المرساة')}</span>
            <span className={styles.kpiValue}>
              {stats.totalContracts} {isArabic ? 'عقود' : 'Contracts'}
            </span>
          </div>
        </div>

        {/* KPI: Avg Savings */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconWrapper}>💰</div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{t('received_bids.kpi_avg_savings', 'متوسط نسبة الوفورات')}</span>
            <span className={styles.kpiValue}>{stats.avgSavings}%</span>
            <span className={styles.kpiTrendPositive}>↑ {isArabic ? 'وفورات ذكية' : 'Smart Savings'}</span>
          </div>
        </div>

        {/* KPI: Highest Technical score */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconWrapper}>🛡️</div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{t('received_bids.kpi_highest_tech', 'أعلى تقييم فني')}</span>
            <span className={styles.kpiValue}>{stats.highestTech}/100</span>
          </div>
        </div>
      </div>

      {/* 2. Enhanced Table Container */}
      <div className={styles.tableContainer}>
        <table className={styles.bidsTable}>
          <thead>
            <tr>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.col_submitting_org', 'الجهة المقدمة للعرض')}
              </th>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.col_target_tender', 'المناقصة المستهدفة')}
              </th>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.col_tech_eval', 'التقييم الفني')}
              </th>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.contract_val', 'قيمة العقد')}
              </th>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.col_bank_guarantee', 'الضمان البنكي')}
              </th>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.delivery_duration', 'مدة الحجز والتنفيذ')}
              </th>
              <th style={{ textAlign: isArabic ? 'right' : 'left' }}>
                {t('received_bids.col_bid_status', 'أوسمة الأداء')}
              </th>
            </tr>
          </thead>
          <tbody>
            {mockAwardedBids.map((bid) => {
              const formattedAmount = Number(bid.financialOffer).toLocaleString();

              return (
                <tr key={bid.id}>
                  {/* Submitting Org */}
                  <td>
                    <div className={styles.infoColumn}>
                      <span className={styles.companyName}>
                        {isArabic ? bid.companyNameAr : bid.companyNameEn}
                      </span>
                      {bid.taxNumber && (
                        <span className={styles.subText}>
                          {t('header.tax_id', 'الرقم الضريبي')}: {bid.taxNumber}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Target Tender */}
                  <td>
                    <div className={styles.infoColumn}>
                      <span className={styles.tenderNum}>{bid.tenderNumber}</span>
                      <span className={styles.tenderTitle} title={isArabic ? bid.tenderTitleAr : bid.tenderTitleEn}>
                        {isArabic ? bid.tenderTitleAr : bid.tenderTitleEn}
                      </span>
                    </div>
                  </td>

                  {/* Technical Score with progress bar */}
                  <td>
                    <div className={styles.scoreWrapper}>
                      <div className={styles.scoreValue}>
                        <span className={styles.scorePercentage}>{bid.technicalScore}%</span>
                        <span className={styles.subText}>/ 100</span>
                      </div>
                      <div className={styles.progressBarTrack}>
                        <div
                          className={styles.progressBarFill}
                          style={{ width: `${bid.technicalScore}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Contract Value & Savings */}
                  <td>
                    <div className={styles.financialColumn}>
                      <span className={styles.financialValue}>
                        {formattedAmount} {bid.currency}
                      </span>
                      <span className={styles.savingsInfo}>
                        ✓ {t('received_bids.kpi_avg_savings', 'وفورات')}: {bid.savingsPercentage}%
                      </span>
                    </div>
                  </td>

                  {/* Bank Guarantee */}
                  <td>
                    <div className={styles.infoColumn}>
                      {bid.bankGuaranteeStatus === 'VALID' ? (
                        <span className={`${styles.guaranteeStatus} ${styles.validGuarantee}`}>
                          🛡️ {t('received_bids.valid_received', 'نشط ومستلم')}
                        </span>
                      ) : (
                        <span className={`${styles.guaranteeStatus} ${styles.expiredGuarantee}`}>
                          ⚠️ {t('received_bids.guarantee_invalid', 'غير صالح')}
                        </span>
                      )}
                      <span className={styles.subText}>{bid.bankGuaranteeNumber}</span>
                    </div>
                  </td>

                  {/* Execution Timeline & Award Date */}
                  <td>
                    <div className={styles.timelineInfo}>
                      <span className={styles.companyName}>
                        {isArabic ? bid.executionTimelineAr : bid.executionTimelineEn}
                      </span>
                      <span className={styles.awardDate}>
                        {isArabic ? 'ترسية بتاريخ' : 'Awarded'}: {bid.awardDate}
                      </span>
                    </div>
                  </td>

                  {/* Badges / Performance */}
                  <td>
                    <div className={styles.badgesWrapper}>
                      {bid.bestValue && (
                        <span className={`${styles.badge} ${styles.bestValueBadge}`} title="Highest Value for Money">
                          🥇 {t('received_bids.badge_best_value', 'أفضل سعر')}
                        </span>
                      )}
                      {bid.topTechnical && (
                        <span className={`${styles.badge} ${styles.topTechnicalBadge}`} title="Top Engineering Compliance">
                          🛡️ {t('received_bids.badge_top_technical', 'أعلى تقييم فني')}
                        </span>
                      )}
                      {bid.officiallyAwarded && (
                        <span className={`${styles.badge} ${styles.officiallyAwardedBadge}`} title="Officially Awarded and Signed Contract">
                          🏆 {t('received_bids.badge_officially_awarded', 'مرسى رسمياً')}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
