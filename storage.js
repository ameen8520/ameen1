export const Storage = {
    keys: {
        STUDENTS: 'hifz_students_v3',
        LOGS: 'hifz_logs_v3',
        AUTH: 'hifz_auth_v3'
    },

    init() {
        if (!localStorage.getItem(this.keys.STUDENTS)) {
            localStorage.setItem(this.keys.STUDENTS, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.keys.LOGS)) {
            localStorage.setItem(this.keys.LOGS, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.keys.AUTH)) {
            const initialAuth = {
                "أمين": "8520",
                "معاذ": "1234"
            };
            localStorage.setItem(this.keys.AUTH, JSON.stringify(initialAuth));
        }
    },

    validateUser(username, password) {
        const authData = JSON.parse(localStorage.getItem(this.keys.AUTH));
        if (authData[username] && authData[username] === password) {
            sessionStorage.setItem('currentAdmin', username);
            return true;
        }
        return false;
    },

    updatePassword(username, newPass) {
        const authData = JSON.parse(localStorage.getItem(this.keys.AUTH));
        authData[username] = newPass;
        localStorage.setItem(this.keys.AUTH, JSON.stringify(authData));
        this.addLog("تغيير كلمة المرور", "إعدادات الأمان");
    },

    getCurrentAdmin() {
        return sessionStorage.getItem('currentAdmin') || "مجهول";
    },

    getStudents() {
        let students = JSON.parse(localStorage.getItem(this.keys.STUDENTS)) || [];
        return students.map(s => this.calculateGrades(s));
    },

    calculateGrades(student) {

        const hifz = student.hifzGrade || 0;
        

        const behavior = student.behaviorGrade || 0;
        


        const attendanceRate = student.attendanceCount > 0 
            ? (student.presentCount / student.attendanceCount) 
            : 0;
        const attendancePoints = Math.round(attendanceRate * 30);

        const total = hifz + behavior + attendancePoints;
        
        return {
            ...student,
            attendanceRate: Math.round(attendanceRate * 100),
            attendancePoints,
            totalGrade: total
        };
    },

    addStudent(data) {
        const students = this.getStudents();
        const newStudent = {
            id: Date.now().toString(),
            name: data.name,
            nationalId: data.nationalId,
            level: data.level || "مبتدئ",
            lastAyah: 0,
            hifzGrade: 0,
            behaviorGrade: 0,
            attendanceCount: 0,
            presentCount: 0,
            ...data
        };
        students.push(newStudent);
        this.saveStudents(students);
        this.addLog("إضافة طالب", newStudent.name);
    },

    updateStudent(id, updates) {
        const students = this.getStudents();
        const idx = students.findIndex(s => s.id === id);
        if (idx !== -1) {
            students[idx] = { ...students[idx], ...updates };
            this.saveStudents(students);
            this.addLog("تحديث بيانات", students[idx].name);
        }
    },

    saveAttendance(records) {
        const students = this.getStudents();
        records.forEach(record => {
            const idx = students.findIndex(s => s.id === record.id);
            if (idx !== -1) {
                students[idx].attendanceCount = (students[idx].attendanceCount || 0) + 1;
                if (record.status === 'present') {
                    students[idx].presentCount = (students[idx].presentCount || 0) + 1;
                }
            }
        });
        this.saveStudents(students);
        this.addLog("رصد حضور", "جلسة يومية");
    },

    saveStudents(students) {
        localStorage.setItem(this.keys.STUDENTS, JSON.stringify(students));
    },

    deleteStudent(id) {
        const students = this.getStudents();
        const student = students.find(s => s.id === id);
        const filtered = students.filter(s => s.id !== id);
        this.saveStudents(filtered);
        this.addLog("حذف طالب", student?.name || "غير معروف");
    },

    addLog(action, target) {
        const logs = JSON.parse(localStorage.getItem(this.keys.LOGS)) || [];
        logs.unshift({
            admin: this.getCurrentAdmin(),
            action,
            target,
            timestamp: new Date().toLocaleString('ar-SA')
        });
        localStorage.setItem(this.keys.LOGS, JSON.stringify(logs.slice(0, 100)));
    },

    getLogs() {
        return JSON.parse(localStorage.getItem(this.keys.LOGS)) || [];
    },

    findByNationalId(id) {
        return this.getStudents().find(s => s.nationalId === id);
    }
};
