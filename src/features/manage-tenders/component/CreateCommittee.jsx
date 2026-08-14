import React, { useState, useMemo } from 'react';
import styles from './CreateCommittee.module.css';

export default function CreateCommittee({ onCancel, onSave, availableTenders, availableEmployees }) {
  const [newCommName, setNewCommName] = useState('');
  const [selectedTender, setSelectedTender] = useState(''); 
  const [tenderTitleToShow, setTenderTitleToShow] = useState(''); 
  const [chosenMembers, setChosenMembers] = useState([]);
  
  const [tenderSearch, setTenderSearch] = useState('');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [showTenderDropdown, setShowTenderDropdown] = useState(false); 

  const filteredTenders = useMemo(() => {
    if (!tenderSearch.trim()) return availableTenders;
    return availableTenders.filter(t => 
      t.number.toLowerCase().includes(tenderSearch.toLowerCase()) ||
      t.title.toLowerCase().includes(tenderSearch.toLowerCase())
    );
  }, [tenderSearch, availableTenders]);

  const filteredEmployees = useMemo(() => {
    return availableEmployees.filter(emp => 
      emp.name.toLowerCase().includes(employeeSearch.toLowerCase())
    );
  }, [employeeSearch, availableEmployees]);

  const handleSelectTender = (tender) => {
    setSelectedTender(tender.number);
    setTenderTitleToShow(`${tender.number} - ${tender.title}`);
    setTenderSearch(''); 
    setShowTenderDropdown(false); 
  };

  const handleMemberCheck = (empId) => {
    const exists = chosenMembers.find(m => m.employeeId === empId);
    if (exists) {
      setChosenMembers(prev => prev.filter(m => m.employeeId !== empId));
    } else {
      setChosenMembers(prev => [...prev, { employeeId: empId, role: 'Technical Member' }]);
    }
  };

  const handleRoleChange = (empId, role) => {
    setChosenMembers(prev => prev.map(m => m.employeeId === empId ? { ...m, role } : m));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newCommName || !selectedTender) {
      alert('Please fill in all basic committee fields and select a tender');
      return;
    }

    if (chosenMembers.length < 3) {
      alert('⚠️ Cannot form committee! At least 3 members must be assigned to ensure legality.');
      return;
    }

    const newCommitteeData = {
      name: newCommName,
      tender_number: selectedTender,
      members: chosenMembers.map(cm => {
        const emp = availableEmployees.find(e => e.id === cm.employeeId);
        return { id: cm.employeeId, name: emp.name, role: cm.role };
      })
    };

    onSave(newCommitteeData);
  };

  return (
    <div className={styles.formContainer}>
      <form onSubmit={handleSubmit} className={styles.creationForm}>
        
        <div className={styles.formSection}>
          <h4>📋 Basic Info for New Committee</h4>
          
          <div className={styles.formGroup}>
            <label>Official Committee Name:</label>
            <input 
              type="text" 
              value={newCommName} 
              onChange={(e) => setNewCommName(e.target.value)} 
              placeholder="e.g. Municipal Building Renovation Evaluation Committee..." 
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup} style={{ position: 'relative' }}>
            <label>Search for target tender or browse all:</label>
            
            {selectedTender ? (
              <div className={styles.selectedTenderBadge}>
                <span>📌 {tenderTitleToShow}</span>
                <button 
                  type="button" 
                  onClick={() => { setSelectedTender(''); setTenderTitleToShow(''); }}
                  className={styles.clearTenderBtn}
                >
                  ✕ Change
                </button>
              </div>
            ) : (
              <>
                <div className={styles.searchFieldWrapper}>
                  <input 
                    type="text"
                    placeholder="🔍 Type to search or click arrow to browse all..."
                    value={tenderSearch}
                    onChange={(e) => {
                      setTenderSearch(e.target.value);
                      setShowTenderDropdown(true);
                    }}
                    onFocus={() => setShowTenderDropdown(true)}
                    className={styles.searchInputFieldWithIcon}
                  />
                  <button
                    type="button"
                    className={styles.dropdownToggleIconBtn}
                    onClick={() => setShowTenderDropdown(!showTenderDropdown)}
                  >
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {showTenderDropdown && (
                  <div className={styles.searchResultsDropdown}>
                    {filteredTenders.length === 0 ? (
                      <div className={styles.noResultsItem}>No tenders currently available...</div>
                    ) : (
                      filteredTenders.map(t => (
                        <div 
                          key={t.id} 
                          className={styles.searchResultItem}
                          onClick={() => handleSelectTender(t)}
                        >
                          <strong>{t.number}</strong> - {t.title}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className={styles.formSection}>
          <div className={styles.sectionHeaderBar}>
            <h4>👥 Assign Committee Members & Functional Roles</h4>
            <div className={styles.searchBoxWrapper}>
              <input 
                type="text"
                placeholder="🔍 Search employee name..."
                value={employeeSearch}
                onChange={(e) => setEmployeeSearch(e.target.value)}
                className={styles.searchInputField}
              />
            </div>
          </div>
          
          <p className={styles.sectionHint}>Select employees and specify their functional role within the committee (Minimum 3 members required).</p>
          
          <div className={styles.employeesGrid}>
            {filteredEmployees.length === 0 ? (
              <p className={styles.noDataText}>No employee found with this name.</p>
            ) : (
              filteredEmployees.map(emp => {
                const isChecked = chosenMembers.some(m => m.employeeId === emp.id);
                const currentMember = chosenMembers.find(m => m.employeeId === emp.id);

                return (
                  <div key={emp.id} className={`${styles.empRow} ${isChecked ? styles.empRowChecked : ''}`}>
                    <label className={styles.checkboxLabel}>
                      <input 
                        type="checkbox" 
                        checked={isChecked} 
                        onChange={() => handleMemberCheck(emp.id)} 
                      />
                      <span>{emp.name}</span>
                    </label>
                    
                    {isChecked && (
                      <select 
                        value={currentMember?.role || 'Technical Member'} 
                        onChange={(e) => handleRoleChange(emp.id, e.target.value)}
                        className={styles.roleSelect}
                      >
                        <option value="Committee Chair">Committee Chair</option>
                        <option value="Technical Member">Technical Member</option>
                        <option value="Financial Member">Financial Member</option>
                        <option value="Committee Rapporteur">Committee Rapporteur</option>
                      </select>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className={styles.formActions}>
          <button type="submit" className={styles.submitBtn}>Approve & Save Committee</button>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>Cancel & Return</button>
        </div>
      </form>
    </div>
  );
}