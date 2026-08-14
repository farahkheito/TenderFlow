import React, { useState } from 'react';
import CreateCommittee from './CreateCommittee';
import styles from './CommitteesEvaluation.module.css';

export default function CommitteesEvaluation() {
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
    alert('Committee formed successfully!');
    setIsCreating(false);
  };

  return (
    <div className={styles.wrapper}>
      {/* Fixed Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>{isCreating ? 'Form New Tenders Committee' : 'Evaluation Committees & Score Tracking'}</h2>
          <p>{isCreating ? 'Enter committee details, assign members and their functional roles' : 'Manage tenders committees and document technical & financial evaluation scores for submitted bids'}</p>
        </div>
        {!isCreating && (
          <button className={styles.createBtn} onClick={() => setIsCreating(true)}>
            ➕ Form New Committee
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
            <h3>👥 Existing Committees & Evaluation Operations</h3>
            <div className={styles.committeesList}>
              {committees.map(comm => (
                <div 
                  key={comm.id} 
                  className={`${styles.committeeCard} ${selectedCommittee?.id === comm.id ? styles.selectedCard : ''}`}
                  onClick={() => setSelectedCommittee(comm)}
                >
                  <div className={styles.cardHeader}>
                    <h4>{comm.name}</h4>
                    <span className={styles.activeBadge}>Active</span>
                  </div>
                  <p className={styles.tenderRef}>Target Tender: <strong>{comm.tender_number}</strong></p>
                  <div className={styles.cardFooter}>
                    <span>👥 {comm.members.length} members</span>
                    <span>📋 {comm.bids_to_evaluate.length} bids</span>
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
                  <p>Tender Reference Number: {selectedCommittee.tender_number}</p>
                </div>

                <div className={styles.membersSection}>
                  <h5>Assigned Committee Members:</h5>
                  <div className={styles.membersTags}>
                    {selectedCommittee.members.map(m => (
                      <span key={m.id} className={styles.memberTag}>
                        <strong>{m.name}</strong> ({m.role})
                      </span>
                    ))}
                  </div>
                </div>

                <div className={styles.bidsSection}>
                  <h5>Status of contractor bids referred to committee (Read-only monitoring):</h5>
                  {selectedCommittee.bids_to_evaluate.length === 0 ? (
                    <p className={styles.noBidsText}>No bids have been submitted or referred to this committee yet.</p>
                  ) : (
                    <table className={styles.evalTable}>
                      <thead>
                        <tr>
                          <th>Submitting Organization</th>
                          <th>Technical Score (100)</th>
                          <th>Current Status</th>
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
                                <span className={styles.neutralScore}>Pending member evaluation</span>
                              )}
                            </td>
                            <td>
                              <span className={`${styles.evalStatusBadge} ${
                                bid.evaluation_status === 'PASSED_TECH' ? styles.badgePassed :
                                bid.evaluation_status === 'REJECTED_TECH' ? styles.badgeFailed : styles.badgePending
                              }`}>
                                {bid.evaluation_status === 'PASSED_TECH' ? 'Technical Passed' :
                                 bid.evaluation_status === 'REJECTED_TECH' ? 'Technically Disqualified' : 'Under Review'}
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
                <p>Please select a committee from the left list to review its structure and referred bids.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}