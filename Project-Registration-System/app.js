// =================================================================
// نظام تسجيل المشاريع الطلابية - الكود الكامل والمصحح
// (مع إصلاح أزرار التعديل والتصدير في الإدارة)
// =================================================================

// =================================================================
// 1. الدوال الأساسية لإدارة التخزين (localStorage)
// =================================================================

/**
 * جلب قائمة المشاريع المخزنة في localStorage.
 */
function getProjects() {
    try {
        const projectsJSON = localStorage.getItem('studentProjects');
        return projectsJSON ? JSON.parse(projectsJSON) : [];
    } catch (error) {
        console.error('خطأ في قراءة المشاريع:', error);
        return [];
    }
}

/**
 * حفظ قائمة المشاريع في localStorage.
 */
function saveProjects(projects) {
    try {
        localStorage.setItem('studentProjects', JSON.stringify(projects));
        return true;
    } catch (error) {
        console.error('خطأ في حفظ المشاريع:', error);
        alert('حدث خطأ أثناء حفظ البيانات. يرجى المحاولة مرة أخرى.');
        return false;
    }
}

/**
 * جلب الحد الأقصى المسموح به لعدد الطلاب.
 */
function getMaxStudentsLimit() {
    try {
        const limit = localStorage.getItem('maxStudentsLimit');
        // القيمة الافتراضية 2
        return limit ? parseInt(limit) : 2;
    } catch (error) {
        console.error('خطأ في قراءة الحد الأقصى:', error);
        return 2;
    }
}

/**
 * حفظ الحد الأقصى المسموح به لعدد الطلاب.
 */
function saveMaxStudentsLimit(limit) {
    try {
        localStorage.setItem('maxStudentsLimit', limit.toString());
        return true;
    } catch (error) {
        console.error('خطأ في حفظ الحد الأقصى:', error);
        return false;
    }
}

/**
 * جلب إعدادات التخصيص.
 */
function getAdminCustomizations() {
    try {
        const customJSON = localStorage.getItem('adminCustomizations');
        // الإعدادات الافتراضية
        return customJSON ? JSON.parse(customJSON) : {
            studentTitle: 'تسجيل المشروع',
            adminTitle: 'لوحة تحكم الإدارة',
            submitBtnText: '✅ تسجيل المشروع',
            primaryColor: '#3498db'
        };
    } catch (error) {
        console.error('خطأ في قراءة التخصيصات:', error);
        return getAdminCustomizations(); 
    }
}

/**
 * حفظ إعدادات التخصيص.
 */
function saveAdminCustomizations(customizations) {
    try {
        localStorage.setItem('adminCustomizations', JSON.stringify(customizations));
        return true;
    } catch (error) {
        console.error('خطأ في حفظ التخصيصات:', error);
        return false;
    }
}

// -----------------------------------------------------------------
// دوال حالة التسجيل
// -----------------------------------------------------------------

/**
 * جلب حالة التسجيل الحالية (مفتوح / متوقف).
 */
function isRegistrationOpen() {
    // القيمة الافتراضية هي 'open' إذا لم يتم التخزين سابقًا
    return localStorage.getItem('registrationStatus') !== 'closed';
}

/**
 * حفظ حالة التسجيل (open/closed).
 */
function setRegistrationStatus(status) {
    try {
        localStorage.setItem('registrationStatus', status);
        return true;
    } catch (error) {
        console.error('خطأ في حفظ حالة التسجيل:', error);
        return false;
    }
}

// =================================================================
// 2. منطق صفحة الطالب (student.html) - الدوال المساعدة للطلاب
// =================================================================

// هذه الدوال يجب أن تكون عامة جزئياً لاستخدامها في التعديل أيضاً

/**
 * تحديث رسالة الحد الأقصى لعدد الطلاب.
 */
function updateStudentInputLimit(studentsContainerId, limitMessageId, addStudentBtnId) {
    const studentsContainer = document.getElementById(studentsContainerId);
    const limitMessage = document.getElementById(limitMessageId);
    const addStudentBtn = document.getElementById(addStudentBtnId);

    if (!studentsContainer || !limitMessage || !addStudentBtn) return;
    
    const currentStudentsCount = studentsContainer.children.length;
    const maxLimit = getMaxStudentsLimit();

    if (currentStudentsCount >= maxLimit) {
        limitMessage.style.display = 'block';
        addStudentBtn.style.display = 'none';
    } else {
        limitMessage.style.display = 'none';
        addStudentBtn.style.display = 'inline-block';
    }
}

/**
 * إضافة حقل إدخال جديد للطالب (تُستخدم لكل من نموذج الطالب والتعديل الإداري).
 */
function addStudentField(containerId, name = '', type = 'صباحي', canDelete = true) {
    const studentsContainer = document.getElementById(containerId);
    if (!studentsContainer) return;

    if (studentsContainer.children.length >= getMaxStudentsLimit()) {
        alert('لقد وصلت إلى الحد الأقصى المسموح به لعدد الطلاب.');
        return;
    }

    const studentDiv = document.createElement('div');
    studentDiv.className = 'student-input-group';
    studentDiv.innerHTML = `
        <input type="text" name="studentName" value="${name}" placeholder="اسم الطالب" required>
        <select name="studentType">
            <option value="صباحي" ${type === 'صباحي' ? 'selected' : ''}>صباحي</option>
            <option value="استضافة" ${type === 'استضافة' ? 'selected' : ''}>استضافة</option>
        </select>
        ${canDelete ? `<button type="button" class="button danger delete-student-btn" onclick="deleteStudentField(this, '${containerId}', '${containerId.replace('students-container', 'limit-message').replace('edit-students-container', 'edit-limit-message')}', '${containerId.replace('students-container', 'add-student-btn').replace('edit-students-container', 'add-edit-student-btn')}')">حذف</button>` : ''}
    `;
    studentsContainer.appendChild(studentDiv);

    // تحديث الرسائل بناءً على الحاوية المستخدمة
    const limitMessageId = containerId.replace('students-container', 'limit-message').replace('edit-students-container', 'edit-limit-message');
    const addStudentBtnId = containerId.replace('students-container', 'add-student-btn').replace('edit-students-container', 'add-edit-student-btn');
    updateStudentInputLimit(containerId, limitMessageId, addStudentBtnId);
}

/**
 * حذف حقل إدخال للطالب (جعلها عامة لتعمل مع onclick)
 */
window.deleteStudentField = function(button, containerId, limitMessageId, addStudentBtnId) {
    const studentsContainer = document.getElementById(containerId);

    if (studentsContainer.children.length > 1) { // لا يمكن حذف الطالب الأول
        button.closest('.student-input-group').remove();
        updateStudentInputLimit(containerId, limitMessageId, addStudentBtnId);
    } else {
        alert('يجب أن يكون هناك طالب واحد على الأقل (الطالب الرئيسي).');
    }
}


/**
 * تهيئة صفحة الطالب
 */
function initStudentPage() {
    
    // العناصر الأساسية للصفحة
    const projectForm = document.getElementById('project-form');
    const addStudentBtn = document.getElementById('add-student-btn');

    // -----------------------------------------------------
    // فحص حالة التسجيل أولاً
    // -----------------------------------------------------
    if (!isRegistrationOpen()) {
        const infoBox = document.querySelector('.info-box'); // الملاحظة المهمة
        
        // 1. إخفاء النموذج وأزرار الإضافة
        if (projectForm) {
            projectForm.style.display = 'none';
        }
        if (addStudentBtn) {
            addStudentBtn.style.display = 'none';
        }

        // 2. إنشاء وعرض رسالة التوقف
        const stopMessage = document.createElement('div');
        stopMessage.className = 'info-box danger-message';
        stopMessage.innerHTML = '<h2>🛑 التسجيل متوقف حاليًا</h2><p>نعتذر، التسجيل في المشاريع متوقف حاليًا. يرجى التواصل مع الإدارة للمزيد من التفاصيل.</p>';

        // التصحيح: نُدخل الرسالة الجديدة بعد مربع الملاحظة (info-box) الموجود بالفعل.
        if (infoBox) {
             infoBox.insertAdjacentElement('afterend', stopMessage);
        } else {
             const pageTitle = document.querySelector('h1');
             if (pageTitle) pageTitle.after(stopMessage);
        }
    }
    
    const studentsContainerId = 'students-container';
    const limitMessageId = 'limit-message';
    const addStudentBtnId = 'add-student-btn';


    // يتم تطبيق هذا المنطق فقط إذا كان التسجيل مفتوحاً
    if (isRegistrationOpen() && projectForm) { 
        // معالج حدث لإضافة طالب جديد
        addStudentBtn.addEventListener('click', () => addStudentField(studentsContainerId, '', 'صباحي', true));

        // معالج حدث إرسال النموذج (لم يتم تغييره)
        projectForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // 1. جمع بيانات الطلاب
            const students = [];
            let mainStudentName = '';
            const studentInputGroups = document.getElementById(studentsContainerId).querySelectorAll('.student-input-group');

            studentInputGroups.forEach((group, index) => {
                const nameInput = group.querySelector('input[name="studentName"]');
                const typeSelect = group.querySelector('select[name="studentType"]');

                if (nameInput && typeSelect) {
                    students.push({
                        name: nameInput.value.trim(),
                        type: typeSelect.value
                    });
                    if (index === 0) {
                        mainStudentName = nameInput.value.trim();
                    }
                }
            });

            const projectName = document.getElementById('projectName').value.trim();
            const currentProjects = getProjects();

            // 2. التحقق من التكرار
            const isMainStudentRegistered = currentProjects.some(project => project.mainStudentName === mainStudentName);
            if (isMainStudentRegistered) {
                alert(`❌ عذراً، الطالب (${mainStudentName}) مسجل بالفعل في مشروع سابق. لا يمكن للطالب الرئيسي التسجيل مرتين.`);
                return;
            }
            const isProjectNameDuplicate = currentProjects.some(project => project.projectName === projectName);
            if (isProjectNameDuplicate) {
                alert(`❌ عذراً، اسم المشروع (${projectName}) مسجل بالفعل. يرجى اختيار اسم آخر.`);
                return;
            }

            // 3. إنشاء وحفظ
            const newProject = {
                id: Date.now(), 
                projectName: projectName,
                mainStudentName: mainStudentName,
                students: students,
                registrationDate: new Date().toISOString()
            };

            currentProjects.push(newProject);

            if (saveProjects(currentProjects)) {
                alert('✅ تم تسجيل المشروع بنجاح!');
                projectForm.reset(); 
                document.getElementById(studentsContainerId).innerHTML = ''; 
                addStudentField(studentsContainerId); 
                renderProjectsTable(); 
            }
        });
        
        addStudentField(studentsContainerId); // إضافة حقل الطالب الأول تلقائياً
        updateStudentInputLimit(studentsContainerId, limitMessageId, addStudentBtnId);
    }


    /**
     * عرض المشاريع المسجلة في جدول الطالب.
     */
    function renderProjectsTable() {
        const tableBody = document.querySelector('#projects-table tbody');
        tableBody.innerHTML = '';
        const projects = getProjects();

        if (projects.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">لا توجد مشاريع مسجلة حتى الآن.</td></tr>';
            return;
        }

        projects.forEach((project, index) => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = index + 1;
            row.insertCell().textContent = project.projectName;

            const studentsCell = row.insertCell();
            const studentsList = document.createElement('ul');
            studentsList.style.listStyle = 'none';
            studentsList.style.padding = '0';
            studentsList.style.margin = '0';

            project.students.forEach(student => {
                const listItem = document.createElement('li');
                listItem.textContent = `${student.name} (${student.type})`;
                studentsList.appendChild(listItem);
            });
            studentsCell.appendChild(studentsList);

            row.insertCell().textContent = new Date(project.registrationDate).toLocaleDateString('ar-EG');
        });
    }


    // -----------------------------------------------------
    // تهيئة أولية
    // -----------------------------------------------------
    renderProjectsTable();
    applyCustomizations();
}

// =================================================================
// 3. منطق صفحة الإدارة (admin.html)
// =================================================================

/**
 * تهيئة صفحة الإدارة
 */
function initAdminPage() {
    // التأكد من تسجيل الدخول
    if (sessionStorage.getItem('isAdminLoggedIn') !== 'true') {
        window.location.href = 'login.html'; // إعادة التوجيه
        return;
    }

    const customizeForm = document.getElementById('customize-form');
    const studentTitleInput = document.getElementById('studentTitleInput');
    const adminTitleInput = document.getElementById('adminTitleInput');
    const submitBtnTextInput = document.getElementById('submitBtnTextInput');
    const primaryColorInput = document.getElementById('primaryColorInput');
    const limitForm = document.getElementById('limit-form');
    const limitInput = document.getElementById('maxStudentsLimitInput');
    const exportBtn = document.getElementById('export-btn');

    // عناصر نموذج التعديل
    const editProjectSection = document.getElementById('edit-project-section');
    const editProjectForm = document.getElementById('edit-project-form');
    const editProjectIdInput = document.getElementById('editProjectId');
    const editProjectNameInput = document.getElementById('editProjectName');
    const editStudentsContainer = document.getElementById('edit-students-container');
    const addEditStudentBtn = document.getElementById('add-edit-student-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const editStudentsContainerId = 'edit-students-container';
    const editLimitMessageId = 'edit-limit-message';
    const addEditStudentBtnId = 'add-edit-student-btn';


    // -----------------------------------------------------
    // 3.1 إدارة حالة التسجيل
    // -----------------------------------------------------
    const registrationStatusText = document.getElementById('registration-status-text');
    const toggleRegistrationBtn = document.getElementById('toggle-registration-btn');

    function updateRegistrationUI() {
        if (isRegistrationOpen()) {
            registrationStatusText.textContent = '✅ التسجيل مفتوح حاليًا';
            registrationStatusText.style.color = '#27ae60'; 
            toggleRegistrationBtn.textContent = '❌ إيقاف التسجيل الآن';
            toggleRegistrationBtn.className = 'button danger';
        } else {
            registrationStatusText.textContent = '🛑 التسجيل متوقف حاليًا';
            registrationStatusText.style.color = '#e74c3c'; 
            toggleRegistrationBtn.textContent = '✅ فتح التسجيل الآن';
            toggleRegistrationBtn.className = 'button primary';
        }
    }

    toggleRegistrationBtn.addEventListener('click', function() {
        const currentStatus = isRegistrationOpen() ? 'open' : 'closed';
        const newStatus = currentStatus === 'open' ? 'closed' : 'open';

        if (confirm(`هل أنت متأكد من رغبتك في تغيير حالة التسجيل إلى: ${newStatus === 'open' ? 'مفتوح' : 'متوقف'}؟`)) {
             if (setRegistrationStatus(newStatus)) {
                updateRegistrationUI();
                alert(`تم تغيير حالة التسجيل بنجاح إلى: ${newStatus === 'open' ? 'مفتوح' : 'متوقف'}`);
            }
        }
    });
    updateRegistrationUI();


    // -----------------------------------------------------
    // 3.2 إدارة الإعدادات العامة
    // -----------------------------------------------------

    function loadSettings() {
        const custom = getAdminCustomizations();
        studentTitleInput.value = custom.studentTitle;
        adminTitleInput.value = custom.adminTitle;
        submitBtnTextInput.value = custom.submitBtnText;
        primaryColorInput.value = custom.primaryColor;

        limitInput.value = getMaxStudentsLimit();
    }

    customizeForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const newCustom = {
            studentTitle: studentTitleInput.value,
            adminTitle: adminTitleInput.value,
            submitBtnText: submitBtnTextInput.value,
            primaryColor: primaryColorInput.value
        };

        if (saveAdminCustomizations(newCustom)) {
            alert('✅ تم حفظ تخصيصات الواجهة بنجاح! سيتم تطبيقها فوراً.');
            applyCustomizations();
        }
    });

    limitForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const newLimit = parseInt(limitInput.value);
        if (newLimit >= 1 && newLimit <= 10) { 
            if (saveMaxStudentsLimit(newLimit)) {
                alert(`✅ تم حفظ الحد الأقصى الجديد للطلاب بنجاح: ${newLimit}`);
            }
        } else {
            alert('⚠️ الحد الأقصى يجب أن يكون بين 1 و 10 طلاب.');
        }
    });

    // -----------------------------------------------------
    // 3.3 منطق التعديل والحذف والتصدير (الإصلاحات هنا)
    // -----------------------------------------------------

    /**
     * عرض المشاريع المسجلة في جدول الإدارة.
     */
    function renderAdminTable() {
        const tableBody = document.querySelector('#admin-table tbody');
        tableBody.innerHTML = '';
        const projects = getProjects();

        if (projects.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">لا توجد مشاريع مسجلة حتى الآن.</td></tr>';
            return;
        }

        projects.forEach((project, index) => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = index + 1;
            row.insertCell().textContent = project.projectName;

            const studentsCell = row.insertCell();
            const studentsList = document.createElement('ul');
            studentsList.style.listStyle = 'none';
            studentsList.style.padding = '0';
            studentsList.style.margin = '0';

            project.students.forEach(student => {
                const listItem = document.createElement('li');
                listItem.textContent = `${student.name}`;
                studentsList.appendChild(listItem);
            });
            studentsCell.appendChild(studentsList);

            row.insertCell().textContent = project.students[0] ? project.students[0].type : 'غير محدد'; 

            const actionsCell = row.insertCell();
            // **الإصلاح: الدوال تعمل الآن بشكل صحيح كدوال عامة (window)**
            actionsCell.innerHTML = `
                <button class="button secondary small" onclick="loadProjectForAdminEdit(${project.id})">تعديل</button>
                <button class="button danger small" onclick="deleteProject(${project.id})">حذف</button>
            `;
        });
    }


    /**
     * تحميل بيانات مشروع معين لنموذج التعديل (جعلها عامة).
     */
    window.loadProjectForAdminEdit = function(id) {
        const projects = getProjects();
        const project = projects.find(p => p.id === id);

        if (!project) {
            alert('❌ المشروع غير موجود.');
            return;
        }

        // إخفاء الأقسام الأخرى وعرض نموذج التعديل
        document.getElementById('admin-projects').style.display = 'none';
        document.getElementById('export-data').style.display = 'none';
        editProjectSection.classList.remove('hidden');

        // تعبئة البيانات
        editProjectIdInput.value = project.id;
        editProjectNameInput.value = project.projectName;

        // تعبئة الطلاب
        editStudentsContainer.innerHTML = '';
        project.students.forEach((student, index) => {
            const canDelete = index !== 0; // الطالب الأول لا يمكن حذفه
            addStudentField(editStudentsContainerId, student.name, student.type, canDelete);
        });

        // التأكد من تحديث الحد الأقصى لأزرار نموذج التعديل
        updateStudentInputLimit(editStudentsContainerId, editLimitMessageId, addEditStudentBtnId);
    }

    /**
     * حفظ التعديلات على المشروع.
     */
    editProjectForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const projectId = parseInt(editProjectIdInput.value);
        const newProjectName = editProjectNameInput.value.trim();
        const projects = getProjects();
        const projectIndex = projects.findIndex(p => p.id === projectId);

        if (projectIndex === -1) return;

        // 1. جمع بيانات الطلاب الجديدة
        const newStudents = [];
        let newMainStudentName = '';
        const studentInputGroups = editStudentsContainer.querySelectorAll('.student-input-group');

        studentInputGroups.forEach((group, index) => {
            const nameInput = group.querySelector('input[name="studentName"]');
            const typeSelect = group.querySelector('select[name="studentType"]');

            if (nameInput && typeSelect) {
                newStudents.push({
                    name: nameInput.value.trim(),
                    type: typeSelect.value
                });
                if (index === 0) {
                    newMainStudentName = nameInput.value.trim();
                }
            }
        });

        // 2. تحديث بيانات المشروع
        projects[projectIndex].projectName = newProjectName;
        projects[projectIndex].students = newStudents;
        projects[projectIndex].mainStudentName = newMainStudentName;

        if (saveProjects(projects)) {
            alert('✅ تم حفظ التعديلات بنجاح!');
            handleCancelEdit(); // العودة إلى الجدول
            renderAdminTable(); // تحديث الجدول
        }
    });

    /**
     * إلغاء عملية التعديل والعودة.
     */
    window.handleCancelEdit = function() {
        editProjectSection.classList.add('hidden');
        document.getElementById('admin-projects').style.display = 'block';
        document.getElementById('export-data').style.display = 'block';
    }
    cancelEditBtn.addEventListener('click', handleCancelEdit);

    /**
     * معالج حدث إضافة طالب في نموذج التعديل.
     */
    addEditStudentBtn.addEventListener('click', () => {
        addStudentField(editStudentsContainerId, '', 'صباحي', true);
    });

    /**
     * حذف مشروع معين (جعلها عامة).
     */
    window.deleteProject = function(id) {
        if (confirm('هل أنت متأكد من حذف هذا المشروع؟ هذا الإجراء لا يمكن التراجع عنه.')) {
            let projects = getProjects();
            projects = projects.filter(project => project.id !== id);

            if (saveProjects(projects)) {
                alert('✅ تم حذف المشروع بنجاح!');
                renderAdminTable();
            }
        }
    }

    /**
     * تصدير البيانات إلى ملف CSV (الإصلاح هنا).
     */
    exportBtn.addEventListener('click', function() {
        const projects = getProjects();
        if (projects.length === 0) {
            alert('لا توجد بيانات لتصديرها.');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // \uFEFF for Arabic BOM
        csvContent += "تسلسل,اسم المشروع,اسم الطالب الرئيسي,نوع الدراسة الرئيسي,الطلاب المشاركون (الاسم ونوع الدراسة),تاريخ التسجيل\n";

        projects.forEach((project, index) => {
            const studentsDetail = project.students.map(s => `${s.name} (${s.type})`).join(' | ');

            const row = [
                index + 1,
                `"${project.projectName}"`,
                `"${project.mainStudentName}"`,
                `"${project.students[0].type}"`,
                `"${studentsDetail}"`,
                new Date(project.registrationDate).toLocaleDateString('ar-EG')
            ].join(',');
            csvContent += row + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Projects_Export.csv");
        document.body.appendChild(link); // required for Firefox
        link.click();
        document.body.removeChild(link);
    });

    // -----------------------------------------------------
    // تهيئة أولية
    // -----------------------------------------------------
    loadSettings();
    renderAdminTable();
}


// =================================================================
// 4. منطق صفحة تسجيل الدخول (login.html)
// =================================================================

/**
 * تهيئة صفحة تسجيل الدخول
 */
function initLoginPage() {
    const loginForm = document.getElementById('admin-login-form');
    const passwordInput = document.getElementById('admin-password');
    const errorMessage = document.getElementById('error-message');

    // كلمة مرور الإدارة الثابتة
    const CORRECT_PASSWORD = 'adminin2025#pass';

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const enteredPassword = passwordInput.value.trim();

        if (enteredPassword === CORRECT_PASSWORD) {
            sessionStorage.setItem('isAdminLoggedIn', 'true');
            window.location.href = 'admin.html';
        } else {
            errorMessage.style.display = 'block';
            passwordInput.value = ''; 
            passwordInput.focus(); 
        }
    });
}

// =================================================================
// 5. تطبيق التخصيصات على جميع الصفحات
// =================================================================

/**
 * تطبيق الألوان والعناوين المخصصة ديناميكياً على جميع الصفحات.
 */
function applyCustomizations() {
    const custom = getAdminCustomizations();

    const studentTitleElement = document.getElementById('page-title-student');
    if (studentTitleElement) {
        studentTitleElement.textContent = custom.studentTitle;
        document.title = `${custom.studentTitle} - صفحة الطالب`;
    }

    const adminTitleElement = document.getElementById('page-title-admin');
    if (adminTitleElement) {
        adminTitleElement.textContent = custom.adminTitle;
        document.title = `${custom.adminTitle} - لوحة الإدارة`;
    }

    const submitBtn = document.getElementById('submit-project-btn');
    if (submitBtn) {
        submitBtn.textContent = custom.submitBtnText;
    }

    const styleSheet = document.getElementById('custom-style');
    const primaryColor = custom.primaryColor || '#3498db'; 

    styleSheet.innerHTML = `
        :root {
            --primary-color: ${primaryColor};
        }
        h1 {
            border-bottom-color: ${primaryColor} !important;
        }
        .button.primary,
        button[type="submit"] {
            background-color: ${primaryColor};
            border-color: ${primaryColor};
        }
        .button.primary:hover,
        button[type="submit"]:hover {
            background-color: ${primaryColor}E0; /* 90% opacity */
        }
        .role-links a:nth-child(1) {
             background-color: ${primaryColor};
        }
        /* تحديث لون الحدود في صفحة الإدارة أيضاً */
        #registration-status-section {
            border-color: ${primaryColor} !important;
        }
    `;
}

// -----------------------------------------------------------------
// تنفيذ الدوال بناءً على الصفحة
// -----------------------------------------------------------------

applyCustomizations(); 

if (document.getElementById('project-form') || document.getElementById('projects-table')) {
    initStudentPage();
} else if (document.getElementById('admin-projects')) {
    initAdminPage();
} else if (document.getElementById('admin-login-form')) {
    initLoginPage();
}