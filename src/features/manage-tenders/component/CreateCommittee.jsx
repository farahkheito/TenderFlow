import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './CreateCommittee.module.css';

export default function CreateCommittee({ onCancel, onSave, availableTenders = [], availableEmployees = [] }) {
  const { t } = useTranslation();
  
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
      alert(t('create_committee.alerts.fill_basic'));
      return;
    }

    if (chosenMembers.length < 3) {
      alert(t('create_committee.alerts.min_members'));
      return;
    }

    const newCommitteeData = {
      name: newCommName,
      tender_number: selectedTender,
      members: chosenMembers.map(cm => {
        const emp = availableEmployees.find(e => e.id === cm.employeeId);
        return { id: cm.employeeId, name: emp ? emp.name : '', role: cm.role };
      })
    };

    onSave(newCommitteeData);
  };

  return (
    <div className={styles.formContainer}>
      <form onSubmit={handleSubmit} className={styles.creationForm}>
        
        <div className={styles.formSection}>
          <h4>{t('create_committee.sec_basic_title')}</h4>
          
          <div className={styles.formGroup}>
            <label>{t('create_committee.lbl_comm_name')}</label>
            <input 
              type="text" 
              value={newCommName} 
              onChange={(e) => setNewCommName(e.target.value)} 
              placeholder={t('create_committee.ph_comm_name')}
              className={styles.inputField}
            />
          </div>

          <div className={styles.formGroup} style={{ position: 'relative' }}>
            <label>{t('create_committee.lbl_select_tender')}</label>
            
            {selectedTender ? (
              <div className={styles.selectedTenderBadge}>
                <span>📌 {tenderTitleToShow}</span>
                <button 
                  type="button" 
                  onClick={() => { setSelectedTender(''); setTenderTitleToShow(''); }}
                  className={styles.clearTenderBtn}
                >
                  {t('create_committee.btn_change_tender')}
                </button>
              </div>
            ) : (
              <>
                <div className={styles.searchFieldWrapper}>
                  <input 
                    type="text"
                    placeholder={t('create_committee.ph_tender_search')}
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
                      <div className={styles.noResultsItem}>{t('create_committee.no_tenders_found')}</div>
                    ) : (
                      filteredTenders.map(tenderItem => (
                        <div 
                          key={tenderItem.id} 
                          className={styles.searchResultItem}
                          onClick={() => handleSelectTender(tenderItem)}
                        >
                          <strong>{tenderItem.number}</strong> - {tenderItem.title}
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
            <h4>{t('create_committee.sec_members_title')}</h4>
            <div className={styles.searchBoxWrapper}>
              <input 
                type="text"
                placeholder={t('create_committee.ph_employee_search')}
                value={employeeSearch}
                onChange={(e) => setEmployeeSearch(e.target.value)}
                className={styles.searchInputField}
              />
            </div>
          </div>
          
          <p className={styles.sectionHint}>{t('create_committee.sec_hint')}</p>
          
          <div className={styles.employeesGrid}>
            {filteredEmployees.length === 0 ? (
              <p className={styles.noDataText}>{t('create_committee.no_employees_found')}</p>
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
                        <option value="Committee Chair">{t('create_committee.roles.chair')}</option>
                        <option value="Technical Member">{t('create_committee.roles.technical')}</option>
                        <option value="Financial Member">{t('create_committee.roles.financial')}</option>
                        <option value="Committee Rapporteur">{t('create_committee.roles.rapporteur')}</option>
                      </select>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className={styles.formActions}>
          <button type="submit" className={styles.submitBtn}>{t('create_committee.btn_approve')}</button>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>{t('create_committee.btn_cancel')}</button>
        </div>
      </form>
    </div>
  );
}