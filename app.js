import { Storage } from './storage.js';
import { UI } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
    lucide.createIcons();


    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;
        
        if (Storage.validateUser(user, pass)) {
            document.getElementById('login-screen').style.display = 'none';
            document.getElementById('main-app').style.display = 'flex';
            document.getElementById('display-admin-name').innerText = user;
            UI.renderStudents();
        } else {
            alert('بيانات الدخول غير صحيحة');
        }
    });


    document.getElementById('change-pass-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const currentAdmin = Storage.getCurrentAdmin();
        const oldPass = document.getElementById('old-pass').value;
        const newPass = document.getElementById('new-pass').value;

        if (Storage.validateUser(currentAdmin, oldPass)) {
            Storage.updatePassword(currentAdmin, newPass);
            alert('تم تحديث كلمة المرور بنجاح');
            e.target.reset();
        } else {
            alert('كلمة المرور الحالية غير صحيحة');
        }
    });


    document.getElementById('add-student-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('new-name').value,
            nationalId: document.getElementById('new-national-id').value,
            level: document.getElementById('new-level').value
        };
        Storage.addStudent(data);
        e.target.reset();
        UI.renderStudents();
    });


    document.getElementById('students-body').addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-edit');
        const deleteBtn = e.target.closest('.btn-delete');

        if (editBtn) {
            const id = editBtn.dataset.id;
            const student = Storage.getStudents().find(s => s.id === id);
            if (student) {
                document.getElementById('edit-student-id').value = student.id;
                document.getElementById('edit-name').value = student.name;
                document.getElementById('edit-national-id').value = student.nationalId;
                document.getElementById('edit-level').value = student.level;
                document.getElementById('edit-last-ayah').value = student.lastAyah || 0;
                document.getElementById('edit-hifz-grade').value = student.hifzGrade || 0;
                document.getElementById('edit-behavior-grade').value = student.behaviorGrade || 0;
                document.getElementById('preview-att-score').innerText = student.attendancePoints || 0;
                document.getElementById('edit-modal').classList.add('active');
            }
        }

        if (deleteBtn) {
            if (confirm('تأكيد حذف ملف الطالب؟')) {
                Storage.deleteStudent(deleteBtn.dataset.id);
                UI.renderStudents();
            }
        }
    });


    document.getElementById('edit-student-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-student-id').value;
        const data = {
            name: document.getElementById('edit-name').value,
            nationalId: document.getElementById('edit-national-id').value,
            level: document.getElementById('edit-level').value,
            lastAyah: parseInt(document.getElementById('edit-last-ayah').value) || 0,
            hifzGrade: parseInt(document.getElementById('edit-hifz-grade').value) || 0,
            behaviorGrade: parseInt(document.getElementById('edit-behavior-grade').value) || 0
        };
        Storage.updateStudent(id, data);
        window.closeEditModal();
        UI.renderStudents();
    });


    document.getElementById('attendance-list').addEventListener('click', (e) => {
        const btn = e.target.closest('.att-btn');
        if (btn) {
            const isPresent = btn.dataset.status === 'present';
            btn.dataset.status = isPresent ? 'absent' : 'present';
            btn.innerText = isPresent ? 'غائب' : 'حاضر';
            btn.className = `att-btn ${isPresent ? 'absent' : 'present'}`;
        }
    });
});

window.saveAttendance = () => {
    const btns = document.querySelectorAll('.att-btn');
    const records = Array.from(btns).map(btn => ({
        id: btn.dataset.id,
        status: btn.dataset.status
    }));
    Storage.saveAttendance(records);
    alert('تم رصد الحضور لهذا اليوم');
    UI.showSection('dashboard');
};

window.showSection = (id) => UI.showSection(id);
window.logout = () => { sessionStorage.clear(); location.reload(); };
window.openParentPortal = () => document.getElementById('parent-portal').classList.add('active');
window.closeParentPortal = () => {
    document.getElementById('parent-portal').classList.remove('active');
    document.getElementById('search-result').innerHTML = '';
};
window.closeEditModal = () => document.getElementById('edit-modal').classList.remove('active');

window.performParentSearch = () => {
    const id = document.getElementById('search-national-id').value;
    const student = Storage.findByNationalId(id);
    UI.showParentResult(student);
};
