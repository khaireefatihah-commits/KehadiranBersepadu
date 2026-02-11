/**
 * Dashboard - Sistem Kehadiran
 * MRSM Sultan Azlan Shah
 */

// Google Sheet Configuration
const SHEET_ID = '1SPOTey75_JvWAFdwNjFmmJMJ9Ml3MHhBI7Ez1pF-c14';
const SHEET_NAME = 'Pelajar';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;

// Google Apps Script Web App URL untuk simpan data
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyc77gPXWqH1zLF4q78OASkcqg7NSsMtbwUqYQvsicCf0Xyl9F5kkxGPiZe_CTyir9N/exec';

// Global variables
let allStudents = [];
let filteredStudents = [];
let pgFilteredStudents = [];
let kokoFilteredStudents = [];

document.addEventListener('DOMContentLoaded', function () {
    // Elements
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const pageTitle = document.getElementById('page-title');
    const currentDate = document.getElementById('current-date');

    // Attendance elements - Kelas
    const attendanceDate = document.getElementById('attendance-date');
    const attendanceDay = document.getElementById('attendance-day');
    const tingkatanSelect = document.getElementById('tingkatan-select');
    const kelasSelect = document.getElementById('kelas-select');
    const studentTbody = document.getElementById('student-tbody');
    const btnAllHadir = document.getElementById('btn-all-hadir');
    const btnSaveAttendance = document.getElementById('btn-save-attendance');
    const saveNote = document.getElementById('save-note');

    // Attendance elements - PG
    const pgAttendanceDate = document.getElementById('pg-attendance-date');
    const pgAttendanceDay = document.getElementById('pg-attendance-day');
    const pgTingkatanSelect = document.getElementById('pg-tingkatan-select');
    const pgKelasSelect = document.getElementById('pg-kelas-select');
    const pgStudentTbody = document.getElementById('pg-student-tbody');
    const pgBtnAllHadir = document.getElementById('pg-btn-all-hadir');
    const pgBtnSaveAttendance = document.getElementById('pg-btn-save-attendance');
    const pgSaveNote = document.getElementById('pg-save-note');

    // Attendance elements - Koko
    const kokoAttendanceDate = document.getElementById('koko-attendance-date');
    const kokoAttendanceDay = document.getElementById('koko-attendance-day');
    const kokoActivitySelect = document.getElementById('koko-activity-select');
    const kokoStudentTbody = document.getElementById('koko-student-tbody');
    const kokoBtnAllHadir = document.getElementById('koko-btn-all-hadir');
    const kokoBtnSaveAttendance = document.getElementById('koko-btn-save-attendance');
    const kokoSaveNote = document.getElementById('koko-save-note');

    // Page titles mapping
    const pageTitles = {
        'kelas': 'Kehadiran Kelas',
        'koko': 'Kehadiran Koko',
        'pg': 'Kehadiran PG',
        'analisis': 'Analisis Kehadiran',
        'laporan': 'Laporan'
    };

    // Days in Malay
    const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

    /**
     * Switch to specified page
     */
    function switchPage(pageName) {
        navItems.forEach(item => {
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        pages.forEach(page => {
            if (page.id === `page-${pageName}`) {
                page.classList.add('active');
            } else {
                page.classList.remove('active');
            }
        });

        pageTitle.textContent = pageTitles[pageName] || 'Dashboard';
    }

    // Nav item click handlers
    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            const pageName = this.dataset.page;
            switchPage(pageName);
        });
    });

    // Set current date
    function updateDate() {
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        const today = new Date();
        currentDate.textContent = today.toLocaleDateString('ms-MY', options);
    }

    updateDate();

    // ============ ATTENDANCE SYSTEM ============

    /**
     * Fetch students from Google Sheet via Apps Script
     */
    async function fetchStudents() {
        // Show loading state
        if (tingkatanSelect) {
            tingkatanSelect.innerHTML = '<option value="">⏳ Memuatkan data...</option>';
            tingkatanSelect.disabled = true;
        }

        try {
            console.log('Fetching students from Apps Script...');

            // Use Apps Script URL to fetch data (avoids CORS issues)
            const response = await fetch(APPS_SCRIPT_URL);
            const data = await response.json();

            console.log('Response:', data);

            if (data.success && data.students) {
                allStudents = data.students;
                window.allStudents = allStudents; // Store globally for analysis page
                console.log(`Loaded ${allStudents.length} students`);

                // Get unique tingkatan values
                const tingkatanList = [...new Set(allStudents.map(s => s.tingkatan))].sort();
                console.log('Available Tingkatan:', tingkatanList);

                // Update tingkatan dropdown
                if (tingkatanSelect) {
                    tingkatanSelect.innerHTML = '<option value="">-- Pilih Tingkatan --</option>';
                    tingkatanList.forEach(t => {
                        const option = document.createElement('option');
                        option.value = t;
                        option.textContent = `Tingkatan ${t}`;
                        tingkatanSelect.appendChild(option);
                    });
                    tingkatanSelect.disabled = false;
                }

                // Update PG tingkatan dropdown
                if (pgTingkatanSelect) {
                    pgTingkatanSelect.innerHTML = '<option value="">-- Pilih Tingkatan --</option>';
                    tingkatanList.forEach(t => {
                        const option = document.createElement('option');
                        option.value = t;
                        option.textContent = `Tingkatan ${t}`;
                        pgTingkatanSelect.appendChild(option);
                    });
                    pgTingkatanSelect.disabled = false;
                }

                // ========== KOKO DATA (dari sheet Kelab/BU/Sukan) ==========
                // Store koko students globally
                if (data.kokoStudents) {
                    window.allKokoStudents = data.kokoStudents;
                    console.log(`Loaded ${data.kokoStudents.length} koko students`);
                }

                // Get activities list from Apps Script response
                const kokoList = data.kokoActivities || [];
                window.kokoActivities = kokoList; // Store globally for analysis page
                console.log('Available Kelab/BU/Sukan:', kokoList);

                // Update Koko activity dropdown
                if (kokoActivitySelect) {
                    kokoActivitySelect.innerHTML = '<option value="">-- Pilih Kelab/BU/Sukan --</option>';
                    kokoList.forEach(activity => {
                        const option = document.createElement('option');
                        option.value = activity;
                        option.textContent = activity;
                        kokoActivitySelect.appendChild(option);
                    });
                    kokoActivitySelect.disabled = false;
                }
            } else {
                throw new Error(data.message || 'Unknown error');
            }

        } catch (error) {
            console.error('Error fetching students:', error);
            if (tingkatanSelect) {
                tingkatanSelect.innerHTML = '<option value="">❌ Gagal memuatkan data</option>';
            }
            alert('❌ Gagal memuatkan data pelajar.\n\nSila pastikan Apps Script telah dikemas kini dan deployed.');
        }
    }

    /**
     * Get unique classes for selected tingkatan
     */
    function getClassesForTingkatan(tingkatan) {
        const classes = [...new Set(
            allStudents
                .filter(s => s.tingkatan === tingkatan)
                .map(s => s.kelas)
        )].sort();
        return classes;
    }

    /**
     * Get students for selected tingkatan and kelas
     */
    function getStudentsForClass(tingkatan, kelas) {
        return allStudents
            .filter(s => s.tingkatan === tingkatan && s.kelas === kelas)
            .sort((a, b) => a.nama.localeCompare(b.nama));
    }

    /**
     * Render student table
     */
    function renderStudentTable(students) {
        studentTbody.innerHTML = '';

        students.forEach((student, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.noMaktab}</td>
                <td>${student.nama}</td>
                <td>
                    <div class="attendance-toggle">
                        <button class="toggle-btn hadir active" data-status="hadir" data-index="${index}">✅ Hadir</button>
                        <button class="toggle-btn tidak-hadir" data-status="tidak-hadir" data-index="${index}">❌ Tidak</button>
                    </div>
                </td>
                <td>
                    <input type="text" class="reason-input" data-index="${index}" placeholder="Masukkan sebab..." disabled>
                </td>
            `;
            studentTbody.appendChild(row);
        });

        // Add toggle event listeners
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', handleToggleClick);
        });

        // Add reason input listeners
        document.querySelectorAll('.reason-input').forEach(input => {
            input.addEventListener('input', updateSaveButton);
        });

        updateStats();
        updateSaveButton();
    }

    /**
     * Handle attendance toggle click
     */
    function handleToggleClick(e) {
        const btn = e.target;
        const index = btn.dataset.index;
        const status = btn.dataset.status;
        const row = btn.closest('tr');
        const reasonInput = row.querySelector('.reason-input');

        // Update active state
        row.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Enable/disable reason input
        if (status === 'tidak-hadir') {
            reasonInput.disabled = false;
            reasonInput.focus();
        } else {
            reasonInput.disabled = true;
            reasonInput.value = '';
            reasonInput.classList.remove('required');
        }

        updateStats();
        updateSaveButton();
    }

    /**
     * Update statistics
     */
    function updateStats() {
        const total = filteredStudents.length;
        const hadir = document.querySelectorAll('.toggle-btn.hadir.active').length;
        const tidakHadir = document.querySelectorAll('.toggle-btn.tidak-hadir.active').length;

        document.getElementById('stat-total').textContent = total;
        document.getElementById('stat-hadir').textContent = hadir;
        document.getElementById('stat-tidak-hadir').textContent = tidakHadir;
    }

    /**
     * Update save button state
     */
    function updateSaveButton() {
        const tidakHadirRows = document.querySelectorAll('.toggle-btn.tidak-hadir.active');
        let allReasonsProvided = true;

        tidakHadirRows.forEach(btn => {
            const row = btn.closest('tr');
            const reasonInput = row.querySelector('.reason-input');
            if (!reasonInput.value.trim()) {
                allReasonsProvided = false;
                reasonInput.classList.add('required');
            } else {
                reasonInput.classList.remove('required');
            }
        });

        const hasDate = attendanceDate.value;
        const hasTingkatan = tingkatanSelect.value;
        const hasKelas = kelasSelect.value;
        const hasStudents = filteredStudents.length > 0;

        if (hasDate && hasTingkatan && hasKelas && hasStudents) {
            if (!allReasonsProvided && tidakHadirRows.length > 0) {
                btnSaveAttendance.disabled = true;
                saveNote.textContent = '⚠️ Sila isi sebab untuk semua pelajar yang tidak hadir';
                saveNote.className = 'save-note error';
            } else {
                btnSaveAttendance.disabled = false;
                saveNote.textContent = '✓ Sedia untuk disimpan';
                saveNote.className = 'save-note success';
            }
        } else {
            btnSaveAttendance.disabled = true;
            saveNote.textContent = '';
        }
    }

    /**
     * Show/hide sections based on selection
     */
    function updateUI() {
        const hasSelection = tingkatanSelect.value && kelasSelect.value;

        document.getElementById('attendance-stats').style.display = hasSelection ? 'grid' : 'none';
        document.getElementById('student-list-card').style.display = hasSelection ? 'block' : 'none';
        document.getElementById('empty-state').style.display = hasSelection ? 'none' : 'block';
    }

    // ============ PG ATTENDANCE FUNCTIONS ============

    /**
     * Render PG student table
     */
    function renderPGStudentTable(students) {
        pgStudentTbody.innerHTML = '';

        students.forEach((student, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.noMaktab}</td>
                <td>${student.nama}</td>
                <td>
                    <div class="attendance-toggle">
                        <button class="toggle-btn hadir active pg-toggle" data-status="hadir" data-index="${index}">✅ Hadir</button>
                        <button class="toggle-btn tidak-hadir pg-toggle" data-status="tidak-hadir" data-index="${index}">❌ Tidak</button>
                    </div>
                </td>
                <td>
                    <input type="text" class="reason-input pg-reason" data-index="${index}" placeholder="Masukkan sebab..." disabled>
                </td>
            `;
            pgStudentTbody.appendChild(row);
        });

        // Add toggle event listeners for PG
        document.querySelectorAll('.pg-toggle').forEach(btn => {
            btn.addEventListener('click', handlePGToggleClick);
        });

        // Add reason input listeners for PG
        document.querySelectorAll('.pg-reason').forEach(input => {
            input.addEventListener('input', updatePGSaveButton);
        });

        updatePGStats();
        updatePGSaveButton();
    }

    /**
     * Handle PG attendance toggle click
     */
    function handlePGToggleClick(e) {
        const btn = e.target;
        const index = btn.dataset.index;
        const status = btn.dataset.status;
        const row = btn.closest('tr');
        const reasonInput = row.querySelector('.pg-reason');

        // Update active state
        row.querySelectorAll('.pg-toggle').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Enable/disable reason input
        if (status === 'tidak-hadir') {
            reasonInput.disabled = false;
            reasonInput.focus();
        } else {
            reasonInput.disabled = true;
            reasonInput.value = '';
            reasonInput.classList.remove('required');
        }

        updatePGStats();
        updatePGSaveButton();
    }

    /**
     * Update PG statistics
     */
    function updatePGStats() {
        const total = pgFilteredStudents.length;
        const hadir = document.querySelectorAll('#pg-student-tbody .toggle-btn.hadir.active').length;
        const tidakHadir = document.querySelectorAll('#pg-student-tbody .toggle-btn.tidak-hadir.active').length;

        document.getElementById('pg-stat-total').textContent = total;
        document.getElementById('pg-stat-hadir').textContent = hadir;
        document.getElementById('pg-stat-tidak-hadir').textContent = tidakHadir;
    }

    /**
     * Update PG save button state
     */
    function updatePGSaveButton() {
        const tidakHadirRows = document.querySelectorAll('#pg-student-tbody .toggle-btn.tidak-hadir.active');
        let allReasonsProvided = true;

        tidakHadirRows.forEach(btn => {
            const row = btn.closest('tr');
            const reasonInput = row.querySelector('.pg-reason');
            if (!reasonInput.value.trim()) {
                allReasonsProvided = false;
                reasonInput.classList.add('required');
            } else {
                reasonInput.classList.remove('required');
            }
        });

        const hasDate = pgAttendanceDate && pgAttendanceDate.value;
        const hasTingkatan = pgTingkatanSelect && pgTingkatanSelect.value;
        const hasKelas = pgKelasSelect && pgKelasSelect.value;
        const hasStudents = pgFilteredStudents.length > 0;

        if (hasDate && hasTingkatan && hasKelas && hasStudents) {
            if (!allReasonsProvided && tidakHadirRows.length > 0) {
                pgBtnSaveAttendance.disabled = true;
                pgSaveNote.textContent = '⚠️ Sila isi sebab untuk semua pelajar yang tidak hadir';
                pgSaveNote.className = 'save-note error';
            } else {
                pgBtnSaveAttendance.disabled = false;
                pgSaveNote.textContent = '✓ Sedia untuk disimpan';
                pgSaveNote.className = 'save-note success';
            }
        } else {
            pgBtnSaveAttendance.disabled = true;
            pgSaveNote.textContent = '';
        }
    }

    /**
     * Show/hide PG sections based on selection
     */
    function updatePGUI() {
        const hasSelection = pgTingkatanSelect && pgTingkatanSelect.value && pgKelasSelect && pgKelasSelect.value;

        document.getElementById('pg-attendance-stats').style.display = hasSelection ? 'grid' : 'none';
        document.getElementById('pg-student-list-card').style.display = hasSelection ? 'block' : 'none';
        document.getElementById('pg-empty-state').style.display = hasSelection ? 'none' : 'block';
    }

    // ============ KOKO ATTENDANCE FUNCTIONS ============

    /**
     * Render Koko student table
     */
    function renderKokoStudentTable(students) {
        kokoStudentTbody.innerHTML = '';

        students.forEach((student, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.noMaktab}</td>
                <td>${student.nama}</td>
                <td>
                    <div class="attendance-toggle">
                        <button class="toggle-btn hadir active koko-toggle" data-status="hadir" data-index="${index}">✅ Hadir</button>
                        <button class="toggle-btn tidak-hadir koko-toggle" data-status="tidak-hadir" data-index="${index}">❌ Tidak</button>
                    </div>
                </td>
                <td>
                    <input type="text" class="reason-input koko-reason" data-index="${index}" placeholder="Masukkan sebab..." disabled>
                </td>
            `;
            kokoStudentTbody.appendChild(row);
        });

        // Add toggle event listeners for Koko
        document.querySelectorAll('.koko-toggle').forEach(btn => {
            btn.addEventListener('click', handleKokoToggleClick);
        });

        // Add reason input listeners for Koko
        document.querySelectorAll('.koko-reason').forEach(input => {
            input.addEventListener('input', updateKokoSaveButton);
        });

        updateKokoStats();
        updateKokoSaveButton();
    }

    /**
     * Handle Koko attendance toggle click
     */
    function handleKokoToggleClick(e) {
        const btn = e.target;
        const index = btn.dataset.index;
        const status = btn.dataset.status;
        const row = btn.closest('tr');
        const reasonInput = row.querySelector('.koko-reason');

        // Update active state
        row.querySelectorAll('.koko-toggle').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Enable/disable reason input
        if (status === 'tidak-hadir') {
            reasonInput.disabled = false;
            reasonInput.focus();
        } else {
            reasonInput.disabled = true;
            reasonInput.value = '';
            reasonInput.classList.remove('required');
        }

        updateKokoStats();
        updateKokoSaveButton();
    }

    /**
     * Update Koko statistics
     */
    function updateKokoStats() {
        const total = kokoFilteredStudents.length;
        const hadir = document.querySelectorAll('#koko-student-tbody .toggle-btn.hadir.active').length;
        const tidakHadir = document.querySelectorAll('#koko-student-tbody .toggle-btn.tidak-hadir.active').length;

        document.getElementById('koko-stat-total').textContent = total;
        document.getElementById('koko-stat-hadir').textContent = hadir;
        document.getElementById('koko-stat-tidak-hadir').textContent = tidakHadir;
    }

    /**
     * Update Koko save button state
     */
    function updateKokoSaveButton() {
        const tidakHadirRows = document.querySelectorAll('#koko-student-tbody .toggle-btn.tidak-hadir.active');
        let allReasonsProvided = true;

        tidakHadirRows.forEach(btn => {
            const row = btn.closest('tr');
            const reasonInput = row.querySelector('.koko-reason');
            if (!reasonInput.value.trim()) {
                allReasonsProvided = false;
                reasonInput.classList.add('required');
            } else {
                reasonInput.classList.remove('required');
            }
        });

        const hasDate = kokoAttendanceDate && kokoAttendanceDate.value;
        const hasActivity = kokoActivitySelect && kokoActivitySelect.value;
        const hasStudents = kokoFilteredStudents.length > 0;

        if (hasDate && hasActivity && hasStudents) {
            if (!allReasonsProvided && tidakHadirRows.length > 0) {
                kokoBtnSaveAttendance.disabled = true;
                kokoSaveNote.textContent = '⚠️ Sila isi sebab untuk semua ahli yang tidak hadir';
                kokoSaveNote.className = 'save-note error';
            } else {
                kokoBtnSaveAttendance.disabled = false;
                kokoSaveNote.textContent = '✓ Sedia untuk disimpan';
                kokoSaveNote.className = 'save-note success';
            }
        } else {
            kokoBtnSaveAttendance.disabled = true;
            kokoSaveNote.textContent = '';
        }
    }

    /**
     * Show/hide Koko sections based on selection
     */
    function updateKokoUI() {
        const hasSelection = kokoActivitySelect && kokoActivitySelect.value;

        document.getElementById('koko-attendance-stats').style.display = hasSelection ? 'grid' : 'none';
        document.getElementById('koko-student-list-card').style.display = hasSelection ? 'block' : 'none';
        document.getElementById('koko-empty-state').style.display = hasSelection ? 'none' : 'block';
    }

    // ============ EVENT LISTENERS ============

    // Set today's date as default
    if (attendanceDate) {
        const today = new Date().toISOString().split('T')[0];
        attendanceDate.value = today;
        attendanceDay.value = days[new Date().getDay()];

        attendanceDate.addEventListener('change', function () {
            const date = new Date(this.value);
            attendanceDay.value = days[date.getDay()];
            updateSaveButton();
        });
    }

    // Tingkatan change handler
    if (tingkatanSelect) {
        tingkatanSelect.addEventListener('change', function () {
            const tingkatan = this.value;
            kelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';

            if (tingkatan) {
                const classes = getClassesForTingkatan(tingkatan);
                classes.forEach(kelas => {
                    const option = document.createElement('option');
                    option.value = kelas;
                    option.textContent = kelas;
                    kelasSelect.appendChild(option);
                });
                kelasSelect.disabled = false;
            } else {
                kelasSelect.disabled = true;
            }

            filteredStudents = [];
            updateUI();
        });
    }

    // Kelas change handler
    if (kelasSelect) {
        kelasSelect.addEventListener('change', function () {
            const tingkatan = tingkatanSelect.value;
            const kelas = this.value;

            if (tingkatan && kelas) {
                filteredStudents = getStudentsForClass(tingkatan, kelas);
                renderStudentTable(filteredStudents);
            } else {
                filteredStudents = [];
            }

            updateUI();
        });
    }

    // All Hadir button
    if (btnAllHadir) {
        btnAllHadir.addEventListener('click', function () {
            document.querySelectorAll('.toggle-btn.hadir').forEach(btn => {
                btn.classList.add('active');
            });
            document.querySelectorAll('.toggle-btn.tidak-hadir').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelectorAll('.reason-input').forEach(input => {
                input.disabled = true;
                input.value = '';
                input.classList.remove('required');
            });
            updateStats();
            updateSaveButton();
        });
    }

    // Save attendance button
    if (btnSaveAttendance) {
        btnSaveAttendance.addEventListener('click', async function () {
            // Collect attendance data
            const attendanceData = {
                tarikh: attendanceDate.value,
                hari: attendanceDay.value,
                waktuMula: document.getElementById('kelas-waktu-mula').value,
                waktuTamat: document.getElementById('kelas-waktu-tamat').value,
                tingkatan: tingkatanSelect.value,
                kelas: kelasSelect.value,
                kehadiran: []
            };

            document.querySelectorAll('#student-tbody tr').forEach((row, index) => {
                const isHadir = row.querySelector('.toggle-btn.hadir.active');
                const reasonInput = row.querySelector('.reason-input');
                attendanceData.kehadiran.push({
                    nama: filteredStudents[index].nama,
                    noMaktab: filteredStudents[index].noMaktab,
                    hadir: !!isHadir,
                    sebab: reasonInput.value || ''
                });
            });

            // Update UI to show loading
            btnSaveAttendance.disabled = true;
            btnSaveAttendance.innerHTML = '⏳ Menghantar...';
            saveNote.textContent = 'Sila tunggu, data sedang dihantar ke Google Sheet...';
            saveNote.className = 'save-note';

            try {
                // Send data to Google Apps Script
                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors', // Required for Google Apps Script
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(attendanceData)
                });

                // Since mode is 'no-cors', we can't read the response
                // But if no error thrown, assume success
                console.log('Attendance Data sent:', attendanceData);

                // Show success message
                saveNote.textContent = '✅ Data kehadiran berjaya dihantar ke Google Sheet!';
                saveNote.className = 'save-note success';

                alert('✅ Kehadiran berjaya disimpan ke Google Sheet!\n\nTarikh: ' + attendanceData.tarikh + '\nKelas: Tingkatan ' + attendanceData.tingkatan + ' ' + attendanceData.kelas + '\nJumlah Pelajar: ' + attendanceData.kehadiran.length);

                // Reset button
                btnSaveAttendance.innerHTML = '💾 Simpan Kehadiran';
                btnSaveAttendance.disabled = false;

            } catch (error) {
                console.error('Error saving attendance:', error);
                saveNote.textContent = '❌ Ralat: ' + error.message;
                saveNote.className = 'save-note error';

                alert('❌ Ralat menghantar data!\n\nSila cuba lagi atau semak sambungan internet.');

                // Reset button
                btnSaveAttendance.innerHTML = '💾 Simpan Kehadiran';
                btnSaveAttendance.disabled = false;
            }
        });
    }

    // ============ PG EVENT LISTENERS ============

    // Set today's date as default for PG
    if (pgAttendanceDate) {
        const today = new Date().toISOString().split('T')[0];
        pgAttendanceDate.value = today;
        pgAttendanceDay.value = days[new Date().getDay()];

        pgAttendanceDate.addEventListener('change', function () {
            const date = new Date(this.value);
            pgAttendanceDay.value = days[date.getDay()];
            updatePGSaveButton();
        });
    }

    // PG Tingkatan change handler
    if (pgTingkatanSelect) {
        pgTingkatanSelect.addEventListener('change', function () {
            const tingkatan = this.value;
            pgKelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';

            if (tingkatan) {
                const classes = getClassesForTingkatan(tingkatan);
                classes.forEach(kelas => {
                    const option = document.createElement('option');
                    option.value = kelas;
                    option.textContent = kelas;
                    pgKelasSelect.appendChild(option);
                });
                pgKelasSelect.disabled = false;
            } else {
                pgKelasSelect.disabled = true;
            }

            pgFilteredStudents = [];
            updatePGUI();
        });
    }

    // PG Kelas change handler
    if (pgKelasSelect) {
        pgKelasSelect.addEventListener('change', function () {
            const tingkatan = pgTingkatanSelect.value;
            const kelas = this.value;

            if (tingkatan && kelas) {
                pgFilteredStudents = getStudentsForClass(tingkatan, kelas);
                renderPGStudentTable(pgFilteredStudents);
            } else {
                pgFilteredStudents = [];
            }

            updatePGUI();
        });
    }

    // PG All Hadir button
    if (pgBtnAllHadir) {
        pgBtnAllHadir.addEventListener('click', function () {
            document.querySelectorAll('#pg-student-tbody .toggle-btn.hadir').forEach(btn => {
                btn.classList.add('active');
            });
            document.querySelectorAll('#pg-student-tbody .toggle-btn.tidak-hadir').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelectorAll('#pg-student-tbody .pg-reason').forEach(input => {
                input.disabled = true;
                input.value = '';
                input.classList.remove('required');
            });
            updatePGStats();
            updatePGSaveButton();
        });
    }

    // PG Save attendance button
    if (pgBtnSaveAttendance) {
        pgBtnSaveAttendance.addEventListener('click', async function () {
            // Collect PG attendance data
            const attendanceData = {
                tarikh: pgAttendanceDate.value,
                hari: pgAttendanceDay.value,
                waktuMula: document.getElementById('pg-waktu-mula').value,
                waktuTamat: document.getElementById('pg-waktu-tamat').value,
                tingkatan: pgTingkatanSelect.value,
                kelas: pgKelasSelect.value,
                jenis: 'PG',
                kehadiran: []
            };

            document.querySelectorAll('#pg-student-tbody tr').forEach((row, index) => {
                const isHadir = row.querySelector('.toggle-btn.hadir.active');
                const reasonInput = row.querySelector('.pg-reason');
                attendanceData.kehadiran.push({
                    nama: pgFilteredStudents[index].nama,
                    noMaktab: pgFilteredStudents[index].noMaktab,
                    hadir: !!isHadir,
                    sebab: reasonInput.value || ''
                });
            });

            // Update UI to show loading
            pgBtnSaveAttendance.disabled = true;
            pgBtnSaveAttendance.innerHTML = '⏳ Menghantar...';
            pgSaveNote.textContent = 'Sila tunggu, data sedang dihantar ke Google Sheet...';
            pgSaveNote.className = 'save-note';

            try {
                // Send data to Google Apps Script
                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors', // Required for Google Apps Script
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(attendanceData)
                });

                // Since mode is 'no-cors', we can't read the response
                // But if no error thrown, assume success
                console.log('PG Attendance Data sent:', attendanceData);

                // Show success message
                pgSaveNote.textContent = '✅ Data kehadiran PG berjaya dihantar ke Google Sheet!';
                pgSaveNote.className = 'save-note success';

                alert('✅ Kehadiran PG berjaya disimpan ke Google Sheet!\n\nTarikh: ' + attendanceData.tarikh + '\nKelas: Tingkatan ' + attendanceData.tingkatan + ' ' + attendanceData.kelas + '\nJumlah Pelajar: ' + attendanceData.kehadiran.length);

                // Reset button
                pgBtnSaveAttendance.innerHTML = '💾 Simpan Kehadiran';
                pgBtnSaveAttendance.disabled = false;

            } catch (error) {
                console.error('Error saving PG attendance:', error);
                pgSaveNote.textContent = '❌ Ralat: ' + error.message;
                pgSaveNote.className = 'save-note error';

                alert('❌ Ralat menghantar data!\n\nSila cuba lagi atau semak sambungan internet.');

                // Reset button
                pgBtnSaveAttendance.innerHTML = '💾 Simpan Kehadiran';
                pgBtnSaveAttendance.disabled = false;
            }
        });
    }

    // ============ KOKO EVENT LISTENERS ============

    // Set today's date as default for Koko
    if (kokoAttendanceDate) {
        const today = new Date().toISOString().split('T')[0];
        kokoAttendanceDate.value = today;
        kokoAttendanceDay.value = days[new Date().getDay()];

        kokoAttendanceDate.addEventListener('change', function () {
            const date = new Date(this.value);
            kokoAttendanceDay.value = days[date.getDay()];
            updateKokoSaveButton();
        });
    }

    // Koko Activity change handler
    if (kokoActivitySelect) {
        kokoActivitySelect.addEventListener('change', function () {
            const activity = this.value;

            if (activity) {
                // Filter students from Kelab/BU/Sukan sheet based on selected activity
                const kokoData = window.allKokoStudents || [];
                kokoFilteredStudents = kokoData.filter(s => s.kelabBUSukan === activity);
                console.log(`Found ${kokoFilteredStudents.length} students for ${activity}`);
                renderKokoStudentTable(kokoFilteredStudents);
            } else {
                kokoFilteredStudents = [];
            }

            updateKokoUI();
        });
    }

    // Koko All Hadir button
    if (kokoBtnAllHadir) {
        kokoBtnAllHadir.addEventListener('click', function () {
            document.querySelectorAll('#koko-student-tbody .toggle-btn.hadir').forEach(btn => {
                btn.classList.add('active');
            });
            document.querySelectorAll('#koko-student-tbody .toggle-btn.tidak-hadir').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelectorAll('#koko-student-tbody .koko-reason').forEach(input => {
                input.disabled = true;
                input.value = '';
                input.classList.remove('required');
            });
            updateKokoStats();
            updateKokoSaveButton();
        });
    }

    // Koko Save attendance button
    if (kokoBtnSaveAttendance) {
        kokoBtnSaveAttendance.addEventListener('click', async function () {
            // Collect Koko attendance data
            const attendanceData = {
                tarikh: kokoAttendanceDate.value,
                hari: kokoAttendanceDay.value,
                waktuMula: document.getElementById('koko-waktu-mula').value,
                waktuTamat: document.getElementById('koko-waktu-tamat').value,
                aktiviti: kokoActivitySelect.value,
                jenis: 'Koko',
                kehadiran: []
            };

            document.querySelectorAll('#koko-student-tbody tr').forEach((row, index) => {
                const isHadir = row.querySelector('.toggle-btn.hadir.active');
                const reasonInput = row.querySelector('.koko-reason');
                attendanceData.kehadiran.push({
                    nama: kokoFilteredStudents[index].nama,
                    noMaktab: kokoFilteredStudents[index].noMaktab,
                    hadir: !!isHadir,
                    sebab: reasonInput.value || ''
                });
            });

            // Update UI to show loading
            kokoBtnSaveAttendance.disabled = true;
            kokoBtnSaveAttendance.innerHTML = '⏳ Menghantar...';
            kokoSaveNote.textContent = 'Sila tunggu, data sedang dihantar ke Google Sheet...';
            kokoSaveNote.className = 'save-note';

            try {
                // Send data to Google Apps Script
                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors', // Required for Google Apps Script
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(attendanceData)
                });

                // Since mode is 'no-cors', we can't read the response
                // But if no error thrown, assume success
                console.log('Koko Attendance Data sent:', attendanceData);

                // Show success message
                kokoSaveNote.textContent = '✅ Data kehadiran Kokurikulum berjaya dihantar ke Google Sheet!';
                kokoSaveNote.className = 'save-note success';

                alert('✅ Kehadiran Kokurikulum berjaya disimpan!\n\nTarikh: ' + attendanceData.tarikh + '\nAktiviti: ' + attendanceData.aktiviti + '\nJumlah Ahli: ' + attendanceData.kehadiran.length);

                // Reset button
                kokoBtnSaveAttendance.innerHTML = '💾 Simpan Kehadiran';
                kokoBtnSaveAttendance.disabled = false;

            } catch (error) {
                console.error('Error saving Koko attendance:', error);
                kokoSaveNote.textContent = '❌ Ralat: ' + error.message;
                kokoSaveNote.className = 'save-note error';

                alert('❌ Ralat menghantar data!\n\nSila cuba lagi atau semak sambungan internet.');

                // Reset button
                kokoBtnSaveAttendance.innerHTML = '💾 Simpan Kehadiran';
                kokoBtnSaveAttendance.disabled = false;
            }
        });
    }

    // Initialize
    fetchStudents();
});

/**
 * Monthly Analysis Functions
 */

// Analysis page elements
let analisisJenis, analisisBulan, analisisTingkatan, analisisKelasSelect, analisisAktiviti;
let btnPaparAnalisis;

/**
 * Initialize Analysis Page Controls
 */
function initAnalysisPage() {
    analisisJenis = document.getElementById('analisis-jenis');
    analisisBulan = document.getElementById('analisis-bulan');
    analisisTingkatan = document.getElementById('analisis-tingkatan');
    analisisKelasSelect = document.getElementById('analisis-kelas-select');
    analisisAktiviti = document.getElementById('analisis-aktiviti');
    btnPaparAnalisis = document.getElementById('btn-papar-analisis');

    if (!analisisJenis) return;

    // Jenis change handler
    analisisJenis.addEventListener('change', handleAnalysisTypeChange);

    // Bulan change handler
    if (analisisBulan) {
        analisisBulan.addEventListener('change', updateAnalysisButton);
    }

    // Tingkatan change handler
    if (analisisTingkatan) {
        analisisTingkatan.addEventListener('change', function () {
            const tingkatan = this.value;
            analisisKelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';

            if (tingkatan && window.allStudents) {
                const classes = [...new Set(
                    window.allStudents
                        .filter(s => s.tingkatan === tingkatan)
                        .map(s => s.kelas)
                )].sort();

                classes.forEach(kelas => {
                    const option = document.createElement('option');
                    option.value = kelas;
                    option.textContent = kelas;
                    analisisKelasSelect.appendChild(option);
                });
                analisisKelasSelect.disabled = false;
            } else {
                analisisKelasSelect.disabled = true;
            }
            updateAnalysisButton();
        });
    }

    // Kelas change handler
    if (analisisKelasSelect) {
        analisisKelasSelect.addEventListener('change', updateAnalysisButton);
    }

    // Aktiviti change handler
    if (analisisAktiviti) {
        analisisAktiviti.addEventListener('change', updateAnalysisButton);
    }

    // Papar button click
    if (btnPaparAnalisis) {
        btnPaparAnalisis.addEventListener('click', fetchMonthlyAnalysis);
    }
}

/**
 * Handle analysis type change
 */
function handleAnalysisTypeChange() {
    const jenis = analisisJenis.value;

    // Show/hide relevant fields
    const tingkatanGroup = document.getElementById('analisis-tingkatan-group');
    const kelasGroup = document.getElementById('analisis-kelas-group');
    const aktivitiGroup = document.getElementById('analisis-aktiviti-group');

    // Reset all
    tingkatanGroup.style.display = 'none';
    kelasGroup.style.display = 'none';
    aktivitiGroup.style.display = 'none';

    // Enable bulan
    analisisBulan.disabled = !jenis;

    if (jenis === 'kelas' || jenis === 'pg') {
        tingkatanGroup.style.display = 'block';
        kelasGroup.style.display = 'block';

        // Reset values
        analisisTingkatan.value = '';
        analisisKelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        analisisKelasSelect.disabled = true;
    } else if (jenis === 'koko') {
        aktivitiGroup.style.display = 'block';

        // Populate aktiviti from koko data
        if (window.kokoActivities) {
            analisisAktiviti.innerHTML = '<option value="">-- Pilih Aktiviti --</option>';
            window.kokoActivities.forEach(activity => {
                const option = document.createElement('option');
                option.value = activity;
                option.textContent = activity;
                analisisAktiviti.appendChild(option);
            });
        }
    }

    updateAnalysisButton();
}

/**
 * Update analysis button state
 */
function updateAnalysisButton() {
    if (!btnPaparAnalisis) return;

    const jenis = analisisJenis?.value;
    const bulan = analisisBulan?.value;

    let isValid = jenis && bulan;

    if (jenis === 'kelas' || jenis === 'pg') {
        const tingkatan = analisisTingkatan?.value;
        const kelas = analisisKelasSelect?.value;
        isValid = isValid && tingkatan && kelas;
    } else if (jenis === 'koko') {
        const aktiviti = analisisAktiviti?.value;
        isValid = isValid && aktiviti;
    }

    btnPaparAnalisis.disabled = !isValid;
}

/**
 * Fetch monthly analysis data
 */
async function fetchMonthlyAnalysis() {
    const jenis = analisisJenis.value;
    const bulan = analisisBulan.value;

    // Build filter params
    let params = `?action=monthlyAnalysis&jenis=${jenis}&bulan=${bulan}`;

    if (jenis === 'kelas' || jenis === 'pg') {
        const tingkatan = analisisTingkatan.value;
        const kelas = analisisKelasSelect.value;
        params += `&tingkatan=${tingkatan}&kelas=${encodeURIComponent(kelas)}`;
    } else if (jenis === 'koko') {
        const aktiviti = analisisAktiviti.value;
        params += `&aktiviti=${encodeURIComponent(aktiviti)}`;
    }

    // Show loading, hide others
    document.getElementById('analisis-loading').style.display = 'block';
    document.getElementById('analisis-monthly-stats').style.display = 'none';
    document.getElementById('analisis-result-card').style.display = 'none';
    document.getElementById('analisis-empty-initial').style.display = 'none';
    document.getElementById('analisis-empty-nodata').style.display = 'none';

    try {
        console.log('Fetching analysis with params:', APPS_SCRIPT_URL + params);
        const response = await fetch(APPS_SCRIPT_URL + params);
        const data = await response.json();

        console.log('Monthly Analysis data:', data);

        // Hide loading
        document.getElementById('analisis-loading').style.display = 'none';

        if (data.success && data.analysis && data.analysis.students.length > 0) {
            const analysis = data.analysis;

            // Show stats
            document.getElementById('analisis-monthly-stats').style.display = 'grid';
            document.getElementById('analisis-result-card').style.display = 'block';

            // Update stats
            document.getElementById('analisis-total-pelajar').textContent = analysis.totalStudents;
            document.getElementById('analisis-peratus').textContent = analysis.overallPercentage + '%';
            document.getElementById('analisis-total-hadir').textContent = analysis.totalHadir;
            document.getElementById('analisis-total-tidak').textContent = analysis.totalTidakHadir;

            // Update title
            const bulanNames = ['', 'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
            const jenisNames = { 'kelas': 'Kelas', 'pg': 'PG', 'koko': 'Koko' };
            document.getElementById('analisis-result-title').textContent = `📋 Senarai Kehadiran ${jenisNames[jenis]}`;
            document.getElementById('analisis-result-subtitle').textContent = `Rekod kehadiran untuk bulan ${bulanNames[parseInt(bulan)]}`;

            // Render table
            renderMonthlyAnalysisTable(analysis.students);
        } else {
            // No data - show message with more info
            document.getElementById('analisis-empty-nodata').style.display = 'block';

            // Log debug info
            console.log('No data found. Response:', data);
            if (data.analysis) {
                console.log('Total students returned:', data.analysis.totalStudents);
            }
        }

    } catch (error) {
        console.error('Error fetching monthly analysis:', error);
        document.getElementById('analisis-loading').style.display = 'none';
        document.getElementById('analisis-empty-nodata').style.display = 'block';
        alert('❌ Ralat mengambil data: ' + error.message);
    }
}

/**
 * Render monthly analysis table
 */
function renderMonthlyAnalysisTable(students) {
    const tbody = document.getElementById('analisis-result-tbody');
    tbody.innerHTML = '';

    students.forEach((student, index) => {
        const percentage = student.total > 0 ? Math.round((student.hadir / student.total) * 100) : 0;
        const statusClass = percentage < 70 ? 'status-danger' :
            percentage < 85 ? 'status-warning' : 'status-success';
        const statusText = percentage < 70 ? 'Kritikal' :
            percentage < 85 ? 'Perhatian' : 'Baik';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${student.noMaktab}</td>
            <td>${student.nama}</td>
            <td>${student.hadir}</td>
            <td>${student.tidakHadir}</td>
            <td>${percentage}%</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// Listen for page switch to analisis and initialize
document.addEventListener('DOMContentLoaded', function () {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function () {
            if (this.dataset.page === 'analisis') {
                initAnalysisPage();

                // Pass allStudents to window for analysis page
                if (typeof allStudents !== 'undefined') {
                    window.allStudents = allStudents;
                }
            }

            if (this.dataset.page === 'laporan') {
                initLaporanPage();
            }
        });
    });

    // Initial setup
    setTimeout(() => {
        initAnalysisPage();
        initLaporanPage();
    }, 500);
});

// ============ LAPORAN PAGE LOGIC ============

// Laporan page elements
let laporanJenis, laporanTarikh, laporanTingkatan, laporanKelasSelect, laporanAktiviti, btnPreviewLaporan;
let currentLaporanData = null;

/**
 * Initialize Laporan page
 */
function initLaporanPage() {
    laporanJenis = document.getElementById('laporan-jenis');
    laporanTarikh = document.getElementById('laporan-tarikh');
    laporanTingkatan = document.getElementById('laporan-tingkatan');
    laporanKelasSelect = document.getElementById('laporan-kelas-select');
    laporanAktiviti = document.getElementById('laporan-aktiviti');
    btnPreviewLaporan = document.getElementById('btn-preview-laporan');

    if (!laporanJenis) return;

    // Set default date to today
    if (laporanTarikh) {
        const today = new Date().toISOString().split('T')[0];
        laporanTarikh.value = today;
    }

    // Jenis change handler
    laporanJenis.addEventListener('change', handleLaporanTypeChange);

    // Tarikh change handler
    if (laporanTarikh) {
        laporanTarikh.addEventListener('change', updateLaporanButton);
    }

    // Tingkatan change handler
    if (laporanTingkatan) {
        laporanTingkatan.addEventListener('change', function () {
            const tingkatan = this.value;
            if (tingkatan && window.allStudents) {
                // Get unique classes for this tingkatan
                const classes = [...new Set(
                    window.allStudents
                        .filter(s => String(s.tingkatan) === tingkatan)
                        .map(s => s.kelas)
                )].sort();

                laporanKelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';
                classes.forEach(kelas => {
                    const option = document.createElement('option');
                    option.value = kelas;
                    option.textContent = kelas;
                    laporanKelasSelect.appendChild(option);
                });
                laporanKelasSelect.disabled = false;
            } else {
                laporanKelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';
                laporanKelasSelect.disabled = true;
            }
            updateLaporanButton();
        });
    }

    // Kelas change handler
    if (laporanKelasSelect) {
        laporanKelasSelect.addEventListener('change', updateLaporanButton);
    }

    // Aktiviti change handler
    if (laporanAktiviti) {
        laporanAktiviti.addEventListener('change', updateLaporanButton);
    }

    // Preview button click
    if (btnPreviewLaporan) {
        btnPreviewLaporan.addEventListener('click', fetchLaporanPreview);
    }

    // Generate PDF button
    const btnGeneratePdf = document.getElementById('btn-generate-pdf');
    if (btnGeneratePdf) {
        btnGeneratePdf.addEventListener('click', generatePDF);
    }
}

/**
 * Handle laporan type change
 */
function handleLaporanTypeChange() {
    const jenis = laporanJenis.value;

    const tingkatanGroup = document.getElementById('laporan-tingkatan-group');
    const kelasGroup = document.getElementById('laporan-kelas-group');
    const aktivitiGroup = document.getElementById('laporan-aktiviti-group');

    // Enable tarikh once jenis is selected
    if (jenis) {
        laporanTarikh.disabled = false;
    } else {
        laporanTarikh.disabled = true;
    }

    // Hide all extra fields first
    tingkatanGroup.style.display = 'none';
    kelasGroup.style.display = 'none';
    aktivitiGroup.style.display = 'none';

    if (jenis === 'kelas' || jenis === 'pg') {
        tingkatanGroup.style.display = 'block';
        kelasGroup.style.display = 'block';

        // Reset values
        laporanTingkatan.value = '';
        laporanKelasSelect.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        laporanKelasSelect.disabled = true;
    } else if (jenis === 'koko') {
        aktivitiGroup.style.display = 'block';

        // Populate aktiviti from koko data
        if (window.kokoActivities) {
            laporanAktiviti.innerHTML = '<option value="">-- Pilih Aktiviti --</option>';
            window.kokoActivities.forEach(activity => {
                const option = document.createElement('option');
                option.value = activity;
                option.textContent = activity;
                laporanAktiviti.appendChild(option);
            });
        }
    }

    updateLaporanButton();
}

/**
 * Update laporan button state
 */
function updateLaporanButton() {
    if (!btnPreviewLaporan) return;

    const jenis = laporanJenis?.value;
    const tarikh = laporanTarikh?.value;

    let isValid = jenis && tarikh;

    if (jenis === 'kelas' || jenis === 'pg') {
        const tingkatan = laporanTingkatan?.value;
        const kelas = laporanKelasSelect?.value;
        isValid = isValid && tingkatan && kelas;
    } else if (jenis === 'koko') {
        const aktiviti = laporanAktiviti?.value;
        isValid = isValid && aktiviti;
    }

    btnPreviewLaporan.disabled = !isValid;
}

/**
 * Fetch laporan preview data
 */
async function fetchLaporanPreview() {
    const jenis = laporanJenis.value;
    const tarikh = laporanTarikh.value;

    // Build filter params
    let params = `?action=dailyReport&jenis=${jenis}&tarikh=${tarikh}`;

    if (jenis === 'kelas' || jenis === 'pg') {
        const tingkatan = laporanTingkatan.value;
        const kelas = laporanKelasSelect.value;
        params += `&tingkatan=${tingkatan}&kelas=${encodeURIComponent(kelas)}`;
    } else if (jenis === 'koko') {
        const aktiviti = laporanAktiviti.value;
        params += `&aktiviti=${encodeURIComponent(aktiviti)}`;
    }

    // Show loading, hide others
    document.getElementById('laporan-loading').style.display = 'block';
    document.getElementById('laporan-preview-stats').style.display = 'none';
    document.getElementById('laporan-preview-card').style.display = 'none';
    document.getElementById('laporan-empty-initial').style.display = 'none';
    document.getElementById('laporan-empty-nodata').style.display = 'none';

    try {
        console.log('Fetching laporan with params:', APPS_SCRIPT_URL + params);
        const response = await fetch(APPS_SCRIPT_URL + params);
        const data = await response.json();

        console.log('Laporan data:', data);

        // Hide loading
        document.getElementById('laporan-loading').style.display = 'none';

        if (data.success && data.records && data.records.length > 0) {
            currentLaporanData = data;

            // Calculate stats
            const totalPelajar = data.records.length;
            const totalHadir = data.records.filter(r => r.status === 'Hadir').length;
            const totalTidak = totalPelajar - totalHadir;
            const peratus = totalPelajar > 0 ? Math.round((totalHadir / totalPelajar) * 100) : 0;

            // Show stats
            document.getElementById('laporan-preview-stats').style.display = 'grid';
            document.getElementById('laporan-preview-card').style.display = 'block';

            // Update stats
            document.getElementById('laporan-total-pelajar').textContent = totalPelajar;
            document.getElementById('laporan-total-hadir').textContent = totalHadir;
            document.getElementById('laporan-total-tidak').textContent = totalTidak;
            document.getElementById('laporan-peratus').textContent = peratus + '%';

            // Update title
            const jenisNames = { 'kelas': 'Kelas', 'pg': 'PG', 'koko': 'Koko' };
            const formattedDate = new Date(tarikh).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
            document.getElementById('laporan-preview-title').textContent = `📋 Laporan Kehadiran ${jenisNames[jenis]}`;
            document.getElementById('laporan-preview-subtitle').textContent = `Rekod kehadiran pada ${formattedDate}`;

            // Render table
            renderLaporanTable(data.records);
        } else {
            // No data
            document.getElementById('laporan-empty-nodata').style.display = 'block';
            currentLaporanData = null;
        }

    } catch (error) {
        console.error('Error fetching laporan:', error);
        document.getElementById('laporan-loading').style.display = 'none';
        document.getElementById('laporan-empty-nodata').style.display = 'block';
        currentLaporanData = null;
    }
}

/**
 * Render laporan preview table
 */
function renderLaporanTable(records) {
    const tbody = document.getElementById('laporan-preview-tbody');
    tbody.innerHTML = '';

    records.forEach((record, index) => {
        const row = document.createElement('tr');
        const statusClass = record.status === 'Hadir' ? 'status-success' : 'status-danger';

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${record.noMaktab}</td>
            <td>${record.nama}</td>
            <td><span class="status-badge ${statusClass}">${record.status}</span></td>
            <td>${record.sebab || '-'}</td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Convert an image to Base64 data URL
 */
function imageToBase64(imgSrc) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            try {
                const dataURL = canvas.toDataURL('image/png');
                resolve(dataURL);
            } catch (e) {
                resolve('');
            }
        };
        img.onerror = function () {
            resolve('');
        };
        img.src = imgSrc;
    });
}

/**
 * Generate PDF from current data
 */
function generatePDF() {
    if (!currentLaporanData || !currentLaporanData.records) {
        alert('⚠️ Tiada data untuk dijana. Sila papar data terlebih dahulu.');
        return;
    }

    // IMPORTANT: Open print window IMMEDIATELY (synchronously) to avoid popup blocker
    const printWindow = window.open('', '_blank');

    if (!printWindow || printWindow.closed || typeof printWindow.closed === 'undefined') {
        alert('⚠️ Popup disekat oleh pelayar. Sila benarkan popup untuk laman ini dan cuba semula.');
        return;
    }

    // Show loading message immediately in the new window
    printWindow.document.open();
    printWindow.document.write(`
        <!DOCTYPE html>
        <html><head><title>Menjana Laporan...</title>
        <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f7fafc; }
            .loading { text-align: center; color: #1e3a5f; }
            .loading h2 { margin-bottom: 10px; }
            .loading p { color: #718096; }
        </style></head>
        <body><div class="loading"><h2>⏳ Menjana Laporan PDF...</h2><p>Sila tunggu sebentar.</p></div></body></html>
    `);
    printWindow.document.close();

    // Show loading state on button
    const btnPdf = document.getElementById('btn-generate-pdf');
    const originalText = btnPdf.innerHTML;
    btnPdf.innerHTML = '<span class="btn-icon">⏳</span><span class="btn-text">Menjana PDF...</span>';
    btnPdf.disabled = true;

    // Convert logos to Base64, then write PDF content
    Promise.all([
        imageToBase64('mara.jpg'),
        imageToBase64('mrsm.jpg')
    ]).then(function ([maraBase64, mrsmBase64]) {

        // Build logo HTML with Base64 or fallback
        const maraLogoHtml = maraBase64 ? `<img src="${maraBase64}" alt="Logo MARA">` : '';
        const mrsmLogoHtml = mrsmBase64 ? `<img src="${mrsmBase64}" alt="Logo MRSM">` : '';

        // Get tarikh, hari, waktu from data
        const tarikh = laporanTarikh.value;
        const formattedDate = new Date(tarikh).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
        const hari = currentLaporanData.hari || '';
        const waktuMulaRaw = currentLaporanData.waktuMula || '';
        const waktuTamatRaw = currentLaporanData.waktuTamat || '';

        console.log('Raw waktu dari API:', waktuMulaRaw, waktuTamatRaw);

        // Convert time to 12h format - handles various formats from Google Sheets
        function to12Hour(timeVal) {
            if (!timeVal) return '';
            const str = String(timeVal);

            // Try to find HH:MM pattern in the string
            const match = str.match(/(\d{1,2}):(\d{2})/);
            if (match) {
                let hours = parseInt(match[1]);
                const mins = match[2];
                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                if (hours === 0) hours = 12;
                return hours + ':' + mins + ' ' + ampm;
            }

            // If no match, return as-is
            return str;
        }
        const waktuMula = to12Hour(waktuMulaRaw);
        const waktuTamat = to12Hour(waktuTamatRaw);

        // Report title
        const jenis = laporanJenis.value;
        const jenisNames = { 'kelas': 'Kelas', 'pg': 'PG', 'koko': 'Koko' };
        const reportTitle = 'Laporan Kehadiran ' + (jenisNames[jenis] || '');

        // Get tingkatan/kelas or aktiviti info
        let extraInfo = '';
        if (jenis === 'kelas' || jenis === 'pg') {
            const tingkatan = laporanTingkatan?.value || '';
            const kelas = laporanKelasSelect?.value || '';
            extraInfo = `Tingkatan ${tingkatan} - ${kelas}`;
        } else if (jenis === 'koko') {
            extraInfo = laporanAktiviti?.value || '';
        }

        // Calculate stats
        const totalPelajar = currentLaporanData.records.length;
        const totalHadir = currentLaporanData.records.filter(r => r.status === 'Hadir').length;
        const totalTidak = totalPelajar - totalHadir;
        const peratus = totalPelajar > 0 ? Math.round((totalHadir / totalPelajar) * 100) : 0;

        // Build table rows with status
        let tableRows = '';
        currentLaporanData.records.forEach((record, index) => {
            const statusClass = record.status === 'Hadir' ? 'status-hadir' : 'status-tidak';
            const statusText = record.status === 'Hadir' ? '✔ Hadir' : '✘ Tidak Hadir';
            tableRows += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${record.nama}</td>
                    <td class="${statusClass}">${statusText}</td>
                </tr>
            `;
        });

        const printContent = `<!DOCTYPE html>
<html>
<head>
    <title>Senarai Nama Pelajar</title>
    <style>
        @page { 
            size: A4; 
            margin: 0; 
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            color: #2c3e50; 
            font-size: 11pt;
            line-height: 1.4;
            padding: 15mm;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
        }
        .logos {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 20px;
            margin-bottom: 10px;
        }
        .logos img {
            width: 60px;
            height: 60px;
            object-fit: contain;
        }
        .stats {
            display: flex;
            justify-content: center;
            gap: 12px;
            margin-bottom: 20px;
        }
        .stat-box {
            text-align: center;
            padding: 8px 18px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            min-width: 100px;
            background: #fafbfc;
        }
        .stat-box.highlight {
            background: #1e3a5f;
            border-color: #1e3a5f;
        }
        .stat-box.highlight .stat-val,
        .stat-box.highlight .stat-lbl {
            color: white;
        }
        .stat-val {
            font-size: 16pt;
            font-weight: 700;
            color: #1e3a5f;
            line-height: 1.2;
        }
        .stat-lbl {
            font-size: 7pt;
            color: #718096;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 2px;
        }
        .info-row {
            display: flex;
            justify-content: center;
            gap: 25px;
            margin-bottom: 18px;
            font-size: 10pt;
            color: #4a5568;
        }
        .info-item {
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .info-label {
            font-weight: 600;
            color: #1e3a5f;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10pt;
        }
        thead th {
            background: #1e3a5f;
            color: white;
            padding: 8px 10px;
            text-align: left;
            font-weight: 600;
            font-size: 9pt;
            text-transform: uppercase;
            letter-spacing: 0.3px;
        }
        thead th:first-child {
            border-radius: 6px 0 0 0;
            text-align: center;
            width: 50px;
        }
        thead th:last-child {
            border-radius: 0 6px 0 0;
            text-align: center;
            width: 120px;
        }
        tbody td {
            padding: 7px 10px;
            border-bottom: 1px solid #e2e8f0;
        }
        tbody td:first-child {
            text-align: center;
            color: #718096;
        }
        tbody td:last-child {
            text-align: center;
        }
        tbody tr:nth-child(even) {
            background: #f7fafc;
        }
        .status-hadir {
            color: #059669;
            font-weight: 600;
        }
        .status-tidak {
            color: #dc2626;
            font-weight: 600;
        }
        .report-title {
            text-align: center;
            font-size: 14pt;
            font-weight: 700;
            color: #1e3a5f;
            margin-bottom: 15px;
            letter-spacing: 0.5px;
        }
        @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="logos">
            ${maraLogoHtml}
            ${mrsmLogoHtml}
        </div>
    </div>
    <div class="report-title">${reportTitle}</div>
    <div class="info-row">
        <div class="info-item">
            <span class="info-label">📅 Tarikh:</span>
            <span>${formattedDate}</span>
        </div>
        <div class="info-item">
            <span class="info-label">📆 Hari:</span>
            <span>${hari}</span>
        </div>
        ${waktuMula ? `<div class="info-item">
            <span class="info-label">⏰ Masa:</span>
            <span>${waktuMula} - ${waktuTamat}</span>
        </div>` : ''}
        ${extraInfo ? `<div class="info-item">
            <span class="info-label">🏫 Kelas:</span>
            <span>${extraInfo}</span>
        </div>` : ''}
    </div>
    <div class="stats">
        <div class="stat-box">
            <div class="stat-val">${totalPelajar}</div>
            <div class="stat-lbl">Jumlah Pelajar</div>
        </div>
        <div class="stat-box">
            <div class="stat-val">${totalHadir}</div>
            <div class="stat-lbl">Hadir</div>
        </div>
        <div class="stat-box">
            <div class="stat-val">${totalTidak}</div>
            <div class="stat-lbl">Tidak Hadir</div>
        </div>
        <div class="stat-box highlight">
            <div class="stat-val">${peratus}%</div>
            <div class="stat-lbl">Peratus Kehadiran</div>
        </div>
    </div>
    <table>
        <thead>
            <tr>
                <th>Bil</th>
                <th>Nama Pelajar</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            ${tableRows}
        </tbody>
    </table>
</body>
</html>`;

        // Write final PDF content to the already-open window
        printWindow.document.open();
        printWindow.document.write(printContent);
        printWindow.document.close();

        // Wait for content to render, then trigger print
        setTimeout(function () {
            try {
                printWindow.focus();
                printWindow.print();
            } catch (e) {
                console.error('Print error:', e);
            }
        }, 600);

    }).catch(function (error) {
        console.error('Error generating PDF:', error);
        printWindow.close();
        alert('❌ Ralat menjana PDF: ' + error.message);
    }).finally(function () {
        // Restore button state
        btnPdf.innerHTML = originalText;
        btnPdf.disabled = false;
    });
}

/**
 * Generate report function (legacy, now replaced)
 */
function generateReport(type) {
    alert(`📄 Menjana laporan ${type.toUpperCase()}...\n\nFungsi ini akan dihubungkan ke sistem laporan.`);
}
