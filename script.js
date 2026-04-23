document.addEventListener('DOMContentLoaded', () => {
    // --- Data Storage and Retrieval --- //
    const STORAGE_KEYS = {
        GROUPS: 'teacher_assistant_groups',
        RECORDS: 'teacher_assistant_records'
    };

    let groups = {}; // { groupName: score }
    let records = []; // [ { studentName, remark, timestamp } ]

    const loadData = () => {
        const storedGroups = localStorage.getItem(STORAGE_KEYS.GROUPS);
        if (storedGroups) {
            groups = JSON.parse(storedGroups);
        }

        const storedRecords = localStorage.getItem(STORAGE_KEYS.RECORDS);
        if (storedRecords) {
            records = JSON.parse(storedRecords);
        }
    };

    const saveData = () => {
        localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
        localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    };

    // --- Group Scoring Functions --- //
    const groupsContainer = document.getElementById('groups-container');
    const groupNameInput = document.getElementById('group-name-input');
    const addGroupBtn = document.getElementById('add-group-btn');
    const clearAllGroupsBtn = document.getElementById('clear-all-groups-btn');

    const renderGroups = () => {
        groupsContainer.innerHTML = '';
        for (const name in groups) {
            const groupCard = document.createElement('div');
            groupCard.className = 'group-card';
            groupCard.setAttribute('data-group-name', name);
            groupCard.innerHTML = `
                <h3>${name}</h3>
                <p>${groups[name]}</p>
                <div class="score-buttons">
                    <button data-action="add" data-value="1">+1</button>
                    <button data-action="add" data-value="5">+5</button>
                    <button data-action="subtract" data-value="1">-1</button>
                    <button data-action="subtract" data-value="5">-5</button>
                </div>
                <button class="delete-group-btn">删除小组</button>
            `;
            groupsContainer.appendChild(groupCard);
        }
    };

    const addGroup = () => {
        const name = groupNameInput.value.trim();
        if (name && !groups[name]) {
            groups[name] = 0;
            groupNameInput.value = '';
            saveData();
            renderGroups();
        } else if (groups[name]) {
            alert('小组已存在！');
        }
    };

    const updateGroupScore = (name, action, value) => {
        if (groups[name] !== undefined) {
            if (action === 'add') {
                groups[name] += value;
            } else if (action === 'subtract') {
                groups[name] -= value;
            }
            saveData();
            renderGroups();
        }
    };

    const deleteGroup = (name) => {
        if (confirm(`确定要删除小组 ${name} 吗？`)) {
            delete groups[name];
            saveData();
            renderGroups();
        }
    };

    const clearAllGroups = () => {
        if (confirm('确定要清空所有小组积分吗？此操作无法撤销。')) {
            groups = {};
            saveData();
            renderGroups();
        }
    };

    // --- Classroom Records Functions --- //
    const recordsList = document.getElementById('records-list');
    const studentNameInput = document.getElementById('student-name-input');
    const remarkInput = document.getElementById('remark-input');
    const addRecordBtn = document.getElementById('add-record-btn');

    const renderRecords = () => {
        recordsList.innerHTML = '';
        records.forEach((record, index) => {
            const listItem = document.createElement('li');
            listItem.setAttribute('data-record-index', index);
            const timestamp = new Date(record.timestamp).toLocaleString();
            listItem.innerHTML = `
                <span>${record.studentName} - ${record.remark} (${timestamp})</span>
                <button class="delete-record-btn">删除</button>
            `;
            recordsList.appendChild(listItem);
        });
    };

    const addRecord = () => {
        const studentName = studentNameInput.value.trim();
        const remark = remarkInput.value.trim();
        if (studentName || remark) {
            records.unshift({ studentName, remark, timestamp: new Date().toISOString() }); // Add to beginning
            studentNameInput.value = '';
            remarkInput.value = '';
            saveData();
            renderRecords();
        } else {
            alert('学生姓名或备注不能为空！');
        }
    };

    const deleteRecord = (index) => {
        if (confirm('确定要删除这条记录吗？')) {
            records.splice(index, 1);
            saveData();
            renderRecords();
        }
    };

    // --- Event Listeners --- //
    addGroupBtn.addEventListener('click', addGroup);
    groupNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addGroup();
    });

    groupsContainer.addEventListener('click', (e) => {
        const target = e.target;
        const groupCard = target.closest('.group-card');
        if (!groupCard) return;

        const groupName = groupCard.getAttribute('data-group-name');

        if (target.tagName === 'BUTTON') {
            if (target.classList.contains('delete-group-btn')) {
                deleteGroup(groupName);
            } else if (target.hasAttribute('data-action')) {
                const action = target.getAttribute('data-action');
                const value = parseInt(target.getAttribute('data-value'));
                updateGroupScore(groupName, action, value);
            }
        }
    });

    clearAllGroupsBtn.addEventListener('click', clearAllGroups);

    addRecordBtn.addEventListener('click', addRecord);
    studentNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addRecord();
    });
    remarkInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addRecord();
    });

    recordsList.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('delete-record-btn')) {
            const listItem = target.closest('li');
            const index = parseInt(listItem.getAttribute('data-record-index'));
            deleteRecord(index);
        }
    });

    // --- Initialization --- //
    loadData();
    renderGroups();
    renderRecords();
});
