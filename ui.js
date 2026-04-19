import { Storage } from './storage.js';

export const UI = {
    renderStudents() {
        const container = document.getElementById('students-body');
        const students = Storage.getStudents();
        container.innerHTML = '';

        students.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="student-info-cell">
                        <strong>${s.name}</strong>
                        <small>${s.nationalId}</small>
                    </div>
                </td>
                <td><span class="lvl-badge">${s.level}</span></td>
                <td><span class="score-val">${s.hifzGrade || 0}</span>/40</td>
                <td><span class="score-val">${s.attendancePoints || 0}</span>/30</td>
                <td><span class="score-val">${s.behaviorGrade || 0}</span>/30</td>
                <td><div class="total-badge">${s.totalGrade}</div></td>
                <td class="actions-cell">
                    <button class="btn-edit" data-id="${s.id}"><i data-lucide="edit-2"></i></button>
                    <button class="btn-delete" data-id="${s.id}"><i data-lucide="trash-2"></i></button>
                </td>
            `;
            container.appendChild(tr);
        });
        
        document.getElementById('total-students').innerText = students.length;
        this.renderHonorRoll(students);
        lucide.createIcons();
    },

    renderHonorRoll(students) {
        const container = document.getElementById('honor-roll-grid');
        container.innerHTML = '';
        
        const top10 = [...students]
            .sort((a, b) => b.totalGrade - a.totalGrade)
            .slice(0, 10);

        top10.forEach((s, index) => {
            const div = document.createElement('div');
            div.className = `honor-card rank-${index + 1}`;
            div.innerHTML = `
                <div class="rank-tag">#${index + 1}</div>
                <div class="medal-icon">
                    <i data-lucide="award" class="${index < 3 ? 'gold' : ''}"></i>
                </div>
                <h4>${s.name}</h4>
                <div class="honor-score">${s.totalGrade}%</div>
                <div class="honor-lvl">${s.level}</div>
            `;
            container.appendChild(div);
        });
    },

    renderAttendance() {
        const container = document.getElementById('attendance-list');
        const students = Storage.getStudents();
        container.innerHTML = '';

        students.forEach(s => {
            const div = document.createElement('div');
            div.className = 'att-card';
            div.innerHTML = `
                <div class="att-name">${s.name}</div>
                <button class="att-btn present" data-id="${s.id}" data-status="present">حاضر</button>
            `;
            container.appendChild(div);
        });
    },

    renderLogs() {
        const container = document.getElementById('activity-log-body');
        const logs = Storage.getLogs();
        container.innerHTML = '';

        logs.forEach(log => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><div class="log-admin">${log.admin}</div></td>
                <td><span class="log-action">${log.action}</span></td>
                <td>${log.target}</td>
                <td><small>${log.timestamp}</small></td>
            `;
            container.appendChild(tr);
        });
    },

    showSection(sectionId) {
        document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        
        const target = document.getElementById(`${sectionId}-section`);
        if(target) target.style.display = 'block';

        const navItem = document.getElementById(`nav-${sectionId === 'students-list' ? 'students' : sectionId}`);
        if(navItem) navItem.classList.add('active');
        
        if(sectionId === 'activity-log') this.renderLogs();
        if(sectionId === 'students-list') this.renderStudents();
        if(sectionId === 'attendance') {
            this.renderAttendance();
            document.getElementById('current-date').innerText = new Date().toLocaleDateString('ar-SA');
        }
        if(sectionId === 'dashboard') this.renderStudents();
        
        lucide.createIcons();
    },

    showParentResult(student) {
        const container = document.getElementById('search-result');
        if (student) {
            container.innerHTML = `
                <div class="result-card">
                    <div class="res-head">
                        <h3>${student.name}</h3>
                        <span class="res-lvl">${student.level}</span>
                    </div>
                    <div class="res-stats">
                        <div class="res-stat-item">
                            <span>الحفظ</span>
                            <strong>${student.hifzGrade}/40</strong>
                        </div>
                        <div class="res-stat-item">
                            <span>الحضور</span>
                            <strong>${student.attendancePoints}/30</strong>
                        </div>
                        <div class="res-stat-item">
                            <span>السلوك</span>
                            <strong>${student.behaviorGrade}/30</strong>
                        </div>
                    </div>
                    <div class="res-total">
                        <label>المعدل العام</label>
                        <div class="final-score-circle">${student.totalGrade}%</div>
                    </div>
                    <p class="res-note">آخر آية مسجلة: ${student.lastAyah || 'غير محدد'}</p>
                </div>
            `;
        } else {
            container.innerHTML = `<div class="error-msg">رقم الهوية غير مسجل في النظام</div>`;
        }
    }
};
