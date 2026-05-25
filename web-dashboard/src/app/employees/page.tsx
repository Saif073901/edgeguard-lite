// src/app/employees/page.tsx
'use client';

import React, { useState } from 'react';
import { Search, UserPlus, CheckCircle, AlertCircle } from 'lucide-react';
import styles from '../../styles/dashboard.module.css';
import componentsStyles from '../../styles/components.module.css';

const INITIAL_EMPLOYEES = [
  { id: 'usr_89201a0b', employee_id: 'NHAI-EMP-501', name: 'Rajesh Kumar Singh', department: 'Project Implementation Unit (PIU)', designation: 'Senior Project Director', templates: 1, synced: true, joined: '2026-05-10' },
  { id: 'usr_b82a0d92', employee_id: 'NHAI-EMP-782', name: 'Priyanka Sharma', department: 'Toll Operations Division', designation: 'Regional Revenue Manager', templates: 1, synced: true, joined: '2026-05-12' },
  { id: 'usr_d74102ef', employee_id: 'NHAI-EMP-304', name: 'Amit Chaudhury', department: 'Highways Development', designation: 'Site Engineer', templates: 1, synced: false, joined: '2026-05-25' },
  { id: 'usr_e0129a8f', employee_id: 'NHAI-EMP-102', name: 'Megha Nair', department: 'Toll Operations Division', designation: 'Station Operator', templates: 1, synced: true, joined: '2026-05-15' },
  { id: 'usr_f9021e8d', employee_id: 'NHAI-EMP-403', name: 'Rohan Gupta', department: 'Highways Development', designation: 'Field Inspector', templates: 1, synced: true, joined: '2026-05-18' },
];

export const EmployeesPage: React.FC = () => {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept =
      deptFilter === 'ALL' || emp.department === deptFilter;

    return matchesSearch && matchesDept;
  });

  const handleRegister = () => {
    const newEmp = {
      id: `usr_${Math.random().toString(16).slice(2, 10)}`,
      employee_id: `NHAI-EMP-${Math.floor(Math.random() * 900) + 100}`,
      name: 'New Registered User',
      department: 'Highways Development',
      designation: 'Toll Trainee',
      templates: 1,
      synced: false,
      joined: new Date().toISOString().split('T')[0]
    };
    setEmployees([newEmp, ...employees]);
    alert('New employee registered and encrypted template queued for edge synchronization.');
  };

  return (
    <div className={styles.pageContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div>
          <h1 className={styles.headerTitle}>Central Employee Register</h1>
          <p className={styles.headerSubtitle}>View and register active employees and distribute encrypted face embeddings.</p>
        </div>
        
        <button className="btn-gold" onClick={handleRegister} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UserPlus size={16} />
          <span>Register New Employee</span>
        </button>
      </div>

      {/* Filters */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <Search size={16} color="#9090A0" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by Employee Name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className={styles.filterSelect}
        >
          <option value="ALL">All Departments</option>
          <option value="Project Implementation Unit (PIU)">PIU Division</option>
          <option value="Toll Operations Division">Toll Operations</option>
          <option value="Highways Development">Highways Development</option>
        </select>
      </div>

      {/* Cards list grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {filteredEmployees.map((emp) => (
          <div key={emp.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(201,168,76,0.1)',
                    color: '#C9A84C',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontWeight: 700,
                  }}
                >
                  {emp.name.charAt(0)}
                </div>
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#FFFFFF' }}>{emp.name}</h4>
                  <span style={{ fontSize: '12px', color: '#9090A0', fontFamily: 'monospace' }}>{emp.employee_id}</span>
                </div>
              </div>
              
              {emp.synced ? (
                <span className={`${componentsStyles.badge} ${componentsStyles.badgeSuccess}`} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle size={10} /> Synced
                </span>
              ) : (
                <span className={`${componentsStyles.badge} ${componentsStyles.badgeWarning}`} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <AlertCircle size={10} /> Local
                </span>
              )}
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9090A0' }}>Department:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 500 }}>{emp.department}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9090A0' }}>Designation:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 500 }}>{emp.designation}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9090A0' }}>AES Embeddings:</span>
                <span style={{ color: '#C9A84C', fontWeight: 600 }}>{emp.templates} Template</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9090A0' }}>Enrolled On:</span>
                <span style={{ color: '#FFFFFF' }}>{emp.joined}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeesPage;
