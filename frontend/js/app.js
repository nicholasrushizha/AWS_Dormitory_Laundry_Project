

const appId = typeof __app_id !== 'undefined' ? __app_id : 'yurt-camasirhane-v1';

// Sabit Kullanım Ücreti (Kurutma dahil hep 20 TL)
const FIXED_FEE = 20;


// Varsayılan Makine Listesi (Başlangıçta tüm makineler BOŞ)
const DEFAULT_MACHINES = [
    { id: 'washer-1', type: 'washer', number: 1, name: 'Çamaşır Makinesi 1', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 45 },
    { id: 'washer-2', type: 'washer', number: 2, name: 'Çamaşır Makinesi 2', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 45 },
    { id: 'washer-3', type: 'washer', number: 3, name: 'Çamaşır Makinesi 3', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 45 },
    { id: 'washer-4', type: 'washer', number: 4, name: 'Çamaşır Makinesi 4', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 45 },
    { id: 'dryer-1', type: 'dryer', number: 1, name: 'Kurutma Makinesi 1', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 60 },
    { id: 'dryer-2', type: 'dryer', number: 2, name: 'Kurutma Makinesi 2', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 60 },
    { id: 'dryer-3', type: 'dryer', number: 3, name: 'Kurutma Makinesi 3', status: 'free', ownerName: '', paymentStatus: 'paid', fee: FIXED_FEE, startedAt: null, endTime: null, durationMins: 60 }
];

// Uygulama Durumu (State)


let machines = [...DEFAULT_MACHINES];
let unpaidRecords = []; // Makinesi boşaltılmış ama borcu devam edenler
let isAdmin = false;
//let adminPin = '2026';


// Tarayıcı hafızasından (localStorage) kayıtlı verileri yükle
// function loadSavedLocalData() {
//     try {
//         const raw = localStorage.getItem(STORAGE_KEY);
//         if (!raw) return;
//         const parsed = JSON.parse(raw);
//         if (Array.isArray(parsed.machines) && parsed.machines.length > 0) {
//             machines = parsed.machines;
//         }
//         if (Array.isArray(parsed.unpaidRecords)) {
//             unpaidRecords = parsed.unpaidRecords;
//         }
//         // if (parsed.adminPin) {
//         //     adminPin = String(parsed.adminPin);
//         // }
//     } catch (err) {
//         console.error("Yerel kayıt okunamadı:", err);
//     }
// }

// // Mevcut tüm verileri kalıcı olarak kaydet
// function persistLocalState() {
//     try {
//         localStorage.setItem(STORAGE_KEY, JSON.stringify({
//             machines,
//             unpaidRecords,
//             savedAt: Date.now()
//         }));
//     } catch (err) {
//         console.error("Yerel kayıt yazılamadı:", err);
//     }
// }

//new js code for fetching machines from backend using fetch API 
// async function loadMachinesFromBackend() {
//     try {
//         const response = await fetch("/api/machines");

//         if (!response.ok) {
//             throw new Error("Failed to fetch machines");
//         }

//         const data = await response.json();

//         if (data.length > 0) {
//             machines = data;
//             renderMachines();
//         }

//     } catch (error) {
//         console.error("Backend machine loading failed:", error);
//     }
// }
async function loadMachinesFromBackend() {
    try {
        const response = await fetch("/api/machines");

        if (!response.ok) {
            throw new Error("Failed to fetch machines");
        }

        const data = await response.json();

            machines = data.map(m => ({
                ...m,
                id: Number(m.id),
                startedAt: m.startedAt == null ? null : Number(m.startedAt),
                endTime: m.endTime == null ? null : Number(m.endTime),
                durationMins: m.durationMins == null ? null : Number(m.durationMins),
                fee: m.fee == null ? null : Number(m.fee)
            }));

        renderMachines();

    } catch (error) {
        console.error("Backend machine loading failed:", error);
    }
}





// Yönetici "Kaydet" butonuna bastığında tüm verileri kalıcı kaydet
// window.saveAllDataNow = function() {
//    // persistLocalState();
//     showToast("Tüm veriler kalıcı olarak kaydedildi.");
// };


// Toast Bildirim Fonksiyonu (alert() yerine)
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-slate-900 text-white' : type === 'error' ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white';
    toast.className = `${bgColor} px-4 py-3 rounded-2xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 transform transition-all duration-300 translate-y-2 opacity-0`;
    toast.innerHTML = `
        <span class="w-2 h-2 rounded-full ${type === 'error' ? 'bg-white' : 'bg-emerald-400'}"></span>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
    });
    setTimeout(() => {
        toast.classList.add('translate-y-2', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Canlı Saat Güncelleme
function updateClock() {
    const now = new Date();
    const clockEl = document.getElementById('live-clock');
    if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
}
setInterval(updateClock, 1000);
updateClock();

// Geri Sayım ve Kartları Periyodik Güncelleme
setInterval(() => {
    renderMachines();
}, 15000);



async function initApp() {
    //loadSavedLocalData();

    // Restore admin login from the backend session
    try {
        const response = await fetch('/api/admin/status');

        if (!response.ok) {
            throw new Error('Failed to check admin session');
        }

        const data = await response.json();
        isAdmin = data.isAdmin === true;

        setConnectionStatus(true, 'Sunucu bağlantısı aktif');

    } catch (error) {
        console.error("Admin session check failed:", error);
        isAdmin = false;
        setConnectionStatus(false, 'Sunucu bağlantısı yok');
    }

    renderAdminButtons();
    renderMachines();
    renderUnpaidList();
}


function setConnectionStatus(isOnline, text) {
    const dot = document.getElementById('connection-dot');
    const label = document.getElementById('connection-text');
    if (dot && label) {
        dot.className = `w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`;
        label.textContent = text;
    }
}





// Ödeme Durumu Seçimi (Modal içi)
window.selectPaymentStatus = function(status) {
    document.getElementById('occupy-payment-status').value = status;
    const paidBtn = document.getElementById('pay-btn-paid');
    const unpaidBtn = document.getElementById('pay-btn-unpaid');

    if (status === 'paid') {
        paidBtn.className = 'py-2.5 px-3 rounded-xl border-2 text-xs font-bold transition flex items-center justify-center gap-1.5 bg-emerald-600 text-white border-emerald-600 shadow-sm';
        unpaidBtn.className = 'py-2.5 px-3 rounded-xl border-2 text-xs font-bold transition flex items-center justify-center gap-1.5 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
    } else {
        unpaidBtn.className = 'py-2.5 px-3 rounded-xl border-2 text-xs font-bold transition flex items-center justify-center gap-1.5 bg-rose-600 text-white border-rose-600 shadow-sm';
        paidBtn.className = 'py-2.5 px-3 rounded-xl border-2 text-xs font-bold transition flex items-center justify-center gap-1.5 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
    }
};

// Makine Durumu Güncelleme İşlemleri
window.openOccupyModal = function(machineId, mode = 'create', preselectedDuration = null) {
    if (!isAdmin) return;
    //const machine = machines.find(m => m.id === machineId);
    const machine = machines.find(m => String(m.id) === String(machineId));
    if (!machine) return;

    const modal = document.getElementById('occupy-modal');
    const titleEl = document.getElementById('occupy-modal-title');
    const subtitleEl = document.getElementById('occupy-modal-subtitle');
    const idInput = document.getElementById('occupy-machine-id');
    const modeInput = document.getElementById('occupy-mode');
    const ownerInput = document.getElementById('occupy-owner-input');
    const durationSection = document.getElementById('occupy-duration-section');
    const durationValInput = document.getElementById('occupy-duration-value');
    const submitBtn = document.getElementById('occupy-submit-btn');
    const paidBtn = document.getElementById('pay-btn-paid');
    const unpaidBtn = document.getElementById('pay-btn-unpaid');

    idInput.value = machine.id;
    modeInput.value = mode;
    subtitleEl.textContent = machine.name;

    // Reset payment buttons to visible every time the modal opens
    paidBtn.style.display = '';
    unpaidBtn.style.display = '';

    if (mode === 'edit') {
        titleEl.textContent = 'Bilgileri ve Ödemeyi Düzenle';
        ownerInput.value = machine.ownerName || '';
        selectPaymentStatus(machine.paymentStatus || 'paid');
        durationSection.classList.add('hidden');
        submitBtn.textContent = 'Değişiklikleri Kaydet';
        submitBtn.className = 'flex-1 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition';
    } else if (subtitleEl.textContent == 'Dryer 1' || subtitleEl.textContent == 'Dryer 2' || subtitleEl.textContent == 'Dryer 3') {
        titleEl.textContent = 'Makineyi Dolu İşaretle';
        ownerInput.value = '';
        selectPaymentStatus('paid');
        paidBtn.style.display = 'none';
        unpaidBtn.style.display = 'none';
        durationSection.classList.remove('hidden');
        submitBtn.textContent = 'Dolu İşaretle';
        submitBtn.className = 'flex-1 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-200 transition';

        const defaultDur = preselectedDuration || (machine.type === 'washer' ? 45 : 60);
        durationValInput.value = defaultDur;
        renderDurationOptions(defaultDur);
    }else {
        titleEl.textContent = 'Makineyi Dolu İşaretle';
        ownerInput.value = '';
        selectPaymentStatus('paid');
        durationSection.classList.remove('hidden');
        submitBtn.textContent = 'Dolu İşaretle';
        submitBtn.className = 'flex-1 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-200 transition';

        const defaultDur = preselectedDuration || (machine.type === 'washer' ? 45 : 60);
        durationValInput.value = defaultDur;
        renderDurationOptions(defaultDur);
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => ownerInput.focus(), 100);
};

window.closeOccupyModal = function() {
    const modal = document.getElementById('occupy-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
};

window.selectDurationOption = function(mins) {
    document.getElementById('occupy-duration-value').value = mins;
    renderDurationOptions(mins);
};

function renderDurationOptions(selectedMins) {
    const options = [30, 45, 60, 90];
    const grid = document.getElementById('duration-options-grid');
    grid.innerHTML = options.map(mins => {
        const isSelected = Number(selectedMins) === mins;
        const btnClass = isSelected
            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
        return `
            <button type="button" onclick="selectDurationOption(${mins})" class="py-2.5 px-2 rounded-xl border text-xs font-bold transition ${btnClass}">
                ${mins} dk
            </button>
        `;
    }).join('');
}

window.handleOccupySubmit = async function(e) {
    e.preventDefault();
    if (!isAdmin) return;

    const machineId = document.getElementById('occupy-machine-id').value;
    const mode = document.getElementById('occupy-mode').value;
    const ownerName = document.getElementById('occupy-owner-input').value.trim();
    const paymentStatus = document.getElementById('occupy-payment-status').value || 'paid';
    const durationMins = Number(document.getElementById('occupy-duration-value').value) || 45;

    if (!ownerName) return;

    closeOccupyModal();

    if (mode === 'edit') {
        await updateOccupantDetails(machineId, ownerName, paymentStatus, FIXED_FEE);
    } else {
        await markAsOccupied(machineId, durationMins, ownerName, paymentStatus, FIXED_FEE);
    }
};

window.updateOccupantDetails = async function(machineId, ownerName, paymentStatus, fee) {
    if (!isAdmin) return;

    try {
        const response = await fetch(`/api/machines/${machineId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ownerName,
                paymentStatus,
                fee
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update machine details');
        }

        const updatedMachine = await response.json();

        machines = machines.map(m =>
            m.id === machineId ? updatedMachine : m
        );

       // persistLocalState();
        renderMachines();
        renderUnpaidList();

        showToast("Kayıt ve ödeme bilgisi güncellendi.");

    } catch (error) {
        console.error("Machine details update error:", error);
        showToast("Bilgi güncellenemedi!", "error");
    }
};

// Çalışan makinede ödemeyi hızlıca "Ödendi" yap
window.markActiveMachinePaid = async function(machineId) {
    if (!isAdmin) return;

    const machine = machines.find(
        m => String(m.id) === String(machineId)
    );

    if (!machine) return;

    const updatedFields = {
        status: machine.status,
        ownerName: machine.ownerName,
        paymentStatus: 'paid',
        startedAt: machine.startedAt,
        endTime: machine.endTime
    };

    try {
        const response = await fetch(`/api/machines/${machineId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedFields)
        });

        if (!response.ok) {
            throw new Error('Payment update failed');
        }

        const updatedMachine = await response.json();

        machines = machines.map(m =>
            String(m.id) === String(updatedMachine.id)
                ? updatedMachine
                : m
        );

       // persistLocalState();
        renderMachines();
        renderUnpaidList();

        showToast("Ödeme alındı olarak işaretlendi.");

    } catch (err) {
        console.error("Ödeme güncelleme hatası:", err);
        showToast("Güncelleme başarısız!", "error");
    }
};

window.markAsOccupied = async function(
    machineId,
    durationMins,
    ownerName = 'Belirtilmedi',
    paymentStatus = 'paid',
    fee = FIXED_FEE
) {
    if (!isAdmin) return;

    const now = Date.now();
    const endTime = now + durationMins * 60000;

    const updatedFields = {
        status: 'occupied',
        ownerName: ownerName,
        paymentStatus: paymentStatus,
        fee: FIXED_FEE,
        startedAt: now,
        endTime: endTime,
        durationMins: durationMins
    };

    try {
        const response = await fetch(`/api/machines/${machineId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedFields)
        });

        if (!response.ok) {
            throw new Error('Machine update failed');
        }

        const updatedMachine = await response.json();

        machines = machines.map(m =>
            m.id === updatedMachine.id
                ? updatedMachine
                : m
        );

       // persistLocalState();
        renderMachines();
        renderUnpaidList();

        showToast(
            `${ownerName} adına ${durationMins} dk DOLU işaretlendi.`
        );

    } catch (err) {
        console.error("Makine güncelleme hatası:", err);
        showToast("Güncelleme kaydedilemedi!", "error");
    }
};




window.markAsFree = async function(machineId) {
    if (!isAdmin) return;

    // Find the machine (IDs may be numbers or strings)
    const targetMachine = machines.find(
        m => String(m.id) === String(machineId)
    );

    if (!targetMachine) {
        showToast("Makine bulunamadı!", "error");
        return;
    }

    // If the machine was occupied and unpaid, save its debt to PostgreSQL
    if (
        targetMachine.status === 'occupied' &&
        targetMachine.paymentStatus === 'unpaid'
    ) {
        const now = Date.now();

        const debtRecord = {
            ownerName: targetMachine.ownerName || 'Belirtilmedi',
            machineName: targetMachine.name,
            fee: targetMachine.fee || FIXED_FEE,
            usedAt: targetMachine.startedAt || now,
            createdAt: now
        };

        try {
            const debtResponse = await fetch('/api/debts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(debtRecord)
            });

            if (!debtResponse.ok) {
                throw new Error('Failed to save debt to PostgreSQL');
            }

            const savedDebt = await debtResponse.json();

            unpaidRecords = [savedDebt, ...unpaidRecords];

            //persistLocalState();
            renderUnpaidList();

        } catch (err) {
            console.error("Borç kaydetme hatası:", err);
            showToast("Borç PostgreSQL'e kaydedilemedi!", "error");
            return;
        }
    }

    // Now mark the machine as free in PostgreSQL
    const updatedFields = {
        status: 'free',
        ownerName: '',
        paymentStatus: 'paid',
        startedAt: null,
        endTime: null
    };

    try {
        const response = await fetch(`/api/machines/${machineId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedFields)
        });

        if (!response.ok) {
            throw new Error('Machine update failed');
        }

        const updatedMachine = await response.json();

        machines = machines.map(m =>
            String(m.id) === String(updatedMachine.id)
                ? updatedMachine
                : m
        );

        //persistLocalState();
        renderMachines();
        renderUnpaidList();

        showToast("Makine boşaltıldı ve güncellendi.");

    } catch (err) {
        console.error("Makine güncelleme hatası:", err);
        showToast("Makine güncellemesi kaydedilemedi!", "error");
    }
};


// Zaman ve Tarih Formatlama Yardımcıları
function formatTime(timestamp) {
    if (!timestamp) return '--:--';
    return new Date(timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function formatDateTime(timestamp) {
    if (!timestamp) return '--.--.---- --:--';
    const d = new Date(timestamp);
    const dateStr = d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    return `${dateStr} ${timeStr}`;
}

function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getRemainingInfo(endTime) {
    if (!endTime) return { text: 'Devam ediyor', isOverdue: false, percent: 50 };
    const diffMs = endTime - Date.now();
    const diffMins = Math.ceil(diffMs / 60000);

    if (diffMins <= 0) {
        return { text: 'Süre doldu (Boşaltma bekleniyor)', isOverdue: true, percent: 100 };
    }
    return { text: `Yaklaşık ${diffMins} dk kaldı`, isOverdue: false, percent: 65 };
}

// Ödeme Yapmayanlar (Borç Listesi) Render Fonksiyonu
// function renderUnpaidList() {
//     const container = document.getElementById('unpaid-list-container');
//     const badge = document.getElementById('unpaid-total-badge');
//     const addBtn = document.getElementById('add-manual-debt-btn');

//     if (addBtn) {
//         if (isAdmin) {
//             addBtn.classList.remove('hidden');
//             addBtn.classList.add('inline-flex');
//         } else {
//             addBtn.classList.add('hidden');
//             addBtn.classList.remove('inline-flex');
//         }
//     }

//     // Şu an makinede çalışan ve "Ödenmedi" olanlar + geçmişten devreden borçlular
//     const activeUnpaid = machines
//         .filter(m => m.status === 'occupied' && m.paymentStatus === 'unpaid')
//         .map(m => ({
//             id: m.id,
//             isActiveMachine: true,
//             ownerName: m.ownerName || 'Belirtilmedi',
//             machineName: `${m.name} (Şu an çalışıyor)`,
//             fee: m.fee || 0,
//             usedAt: m.startedAt || Date.now()
//         }));

//     const pastUnpaid = unpaidRecords.map(r => ({
//         id: r.id,
//         isActiveMachine: false,
//         ownerName: r.ownerName || 'Belirtilmedi',
//         machineName: r.machineName || 'Makine Kullanımı',
//         fee: r.fee || 0,
//         usedAt: r.usedAt || r.createdAt || Date.now()
//     }));

//     const allUnpaid = [...activeUnpaid, ...pastUnpaid];
//     const totalAmount = allUnpaid.reduce((sum, item) => sum + (Number(item.fee) || 0), 0);

//     if (badge) {
//         badge.textContent = `${allUnpaid.length} Kişi • ₺${totalAmount}`;
//     }

//     if (!container) return;

//     if (allUnpaid.length === 0) {
//         container.innerHTML = `
//             <div class="p-8 text-center">
//                 <div class="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2.5">
//                     <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
//                         <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                     </svg>
//                 </div>
//                 <p class="text-sm font-bold text-slate-800">Ödeme yapmayan kimse bulunmuyor</p>
//                 <p class="text-xs text-slate-500 mt-0.5">Tüm kullanımların ödemesi alınmış durumda.</p>
//             </div>
//         `;
//         return;
//     }

//     container.innerHTML = allUnpaid.map(item => {
//         const safeName = escapeHTML(item.ownerName);
//         const safeMachine = escapeHTML(item.machineName);
//         const dateText = formatDateTime(item.usedAt);

//         const actionBtnHTML = isAdmin ? `
//             <button onclick="${item.isActiveMachine ? `markActiveMachinePaid('${item.id}')` : `resolveDebtRecord('${item.id}')`}"
//                 class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm shrink-0 flex items-center gap-1">
//                 <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
//                     <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
//                 </svg>
//                 <span>Ödeme Alındı</span>
//             </button>
//         ` : '';

//         return `
//             <div class="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition">
//                 <div class="flex items-start sm:items-center gap-3 min-w-0">
//                     <div class="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 font-extrabold text-sm flex items-center justify-center shrink-0">
//                         ₺${item.fee}
//                     </div>
//                     <div class="min-w-0">
//                         <div class="flex flex-wrap items-center gap-2">
//                             <p class="text-sm font-extrabold text-slate-900 truncate">${safeName}</p>
//                             <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${item.isActiveMachine ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'}">
//                                 ${item.isActiveMachine ? 'Makinede • Ödenmedi' : 'Ödenmedi'}
//                             </span>
//                         </div>
//                         <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
//                             <span class="font-medium text-slate-700">${safeMachine}</span>
//                             <span>•</span>
//                             <span class="flex items-center gap-1">
//                                 <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
//                                     <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
//                                     <line x1="16" y1="2" x2="16" y2="6" />
//                                     <line x1="8" y1="2" x2="8" y2="6" />
//                                     <line x1="3" y1="10" x2="21" y2="10" />
//                                 </svg>
//                                 ${dateText}
//                             </span>
//                         </div>
//                     </div>
//                 </div>
//                 <div class="flex items-center justify-end gap-2">
//                     ${actionBtnHTML}
//                 </div>
//             </div>
//         `;
//     }).join('');
// }


// Ödeme Yapmayanlar (Borç Listesi) Render Fonksiyonu
function renderUnpaidList() {
    const container = document.getElementById('unpaid-list-container');
    const badge = document.getElementById('unpaid-total-badge');
    const addBtn = document.getElementById('add-manual-debt-btn');

    if (addBtn) {
        if (isAdmin) {
            addBtn.classList.remove('hidden');
            addBtn.classList.add('inline-flex');
        } else {
            addBtn.classList.add('hidden');
            addBtn.classList.remove('inline-flex');
        }
    }

    // Active unpaid machines
    const activeUnpaid = machines
        .filter(m => m.status === 'occupied' && m.paymentStatus === 'unpaid')
        .map(m => ({
            id: m.id,
            isActiveMachine: true,
            ownerName: m.ownerName || 'Belirtilmedi',
            machineName: `${m.name} (Şu an çalışıyor)`,
            fee: m.fee || 0,
            usedAt: m.startedAt || Date.now()
        }));

    // Historical unpaid debts
    const pastUnpaid = unpaidRecords.map(r => ({
        id: r.id,
        isActiveMachine: false,
        ownerName: r.ownerName || 'Belirtilmedi',
        machineName: r.machineName || 'Makine Kullanımı',
        fee: r.fee || 0,
        usedAt: r.usedAt || r.createdAt || Date.now()
    }));

    const allUnpaid = [...activeUnpaid, ...pastUnpaid];

    // Group records by normalized student name
    const groupedDebts = new Map();

    allUnpaid.forEach(item => {
        const normalizedName = item.ownerName
            .trim()
            .replace(/\s+/g, ' ')
            .toLocaleLowerCase('tr-TR');

        if (!groupedDebts.has(normalizedName)) {
            groupedDebts.set(normalizedName, {
                ownerName: item.ownerName.trim(),
                items: [],
                total: 0
            });
        }

        const group = groupedDebts.get(normalizedName);

        group.items.push(item);
        group.total += Number(item.fee) || 0;
    });

    const groups = Array.from(groupedDebts.values());

    const totalAmount = groups.reduce(
        (sum, group) => sum + group.total,
        0
    );

    // Badge now counts students instead of individual debts
    if (badge) {
        badge.textContent = `${groups.length} Öğrenci • ₺${totalAmount}`;
    }

    if (!container) return;

    if (groups.length === 0) {
        container.innerHTML = `
            <div class="p-8 text-center">
                <div class="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2.5">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <p class="text-sm font-bold text-slate-800">Ödeme yapmayan kimse bulunmuyor</p>
                <p class="text-xs text-slate-500 mt-0.5">Tüm kullanımların ödemesi alınmış durumda.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = groups.map(group => {
        const safeName = escapeHTML(group.ownerName);

        const transactionsHTML = group.items.map(item => {
            const safeMachine = escapeHTML(item.machineName);
            const dateText = formatDateTime(item.usedAt);

            const actionBtnHTML = isAdmin ? `
                <button onclick="${item.isActiveMachine
                    ? `markActiveMachinePaid('${item.id}')`
                    : `resolveDebtRecord('${item.id}')`}"
                    class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shrink-0">
                    ✓ Ödeme Alındı
                </button>
            ` : '';

            return `
                <div class="p-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div class="min-w-0">
                        <p class="text-xs font-bold text-slate-700">${safeMachine}</p>
                        <p class="text-xs text-slate-500 mt-1">${dateText}</p>
                        <p class="text-sm font-extrabold text-rose-600 mt-1">₺${item.fee}</p>
                    </div>
                    ${actionBtnHTML}
                </div>
            `;
        }).join('');

        return `
            <details class="border-b border-slate-100 group">
                <summary class="p-4 sm:px-6 cursor-pointer list-none flex items-center justify-between gap-3 hover:bg-slate-50 transition">
                    <div class="min-w-0">
                        <p class="text-sm font-extrabold text-slate-900">${safeName}</p>
                        <p class="text-xs text-slate-500 mt-1">
                            ${group.items.length} unpaid transaction${group.items.length === 1 ? '' : 's'}
                        </p>
                    </div>

                    <div class="flex items-center gap-3 shrink-0">
                        <span class="text-base font-extrabold text-rose-600">₺${group.total}</span>
                        <span class="text-slate-400 transition-transform group-open:rotate-180">▼</span>
                    </div>
                </summary>

                <div class="bg-slate-50/70">
                    ${transactionsHTML}
                </div>
            </details>
        `;
    }).join('');
}


//load debts from backend API
async function loadDebtsFromBackend() {
    //if (!isAdmin) return;

    try {
        const response = await fetch("/api/debts");

        if (!response.ok) {
            throw new Error("Failed to fetch debts");
        }

        const data = await response.json();

        unpaidRecords = data;
        renderUnpaidList();

    } catch (error) {
        console.error("Backend debt loading failed:", error);
    }
}

// Geçmiş Borç Kaydını Kapatma (Silme)
window.resolveDebtRecord = async function(debtId) {
    if (!isAdmin) return;

    try {
        const response = await fetch(`/api/debts/${debtId}`, {
            method: 'PATCH'
        });

        if (!response.ok) {
            throw new Error('Debt payment update failed');
        }

        const updatedDebt = await response.json();

        unpaidRecords = unpaidRecords.filter(
            r => String(r.id) !== String(updatedDebt.id)
        );

        //persistLocalState();
        renderUnpaidList();

        showToast(
            "Borç ödendi olarak işaretlendi."
        );

    } catch (err) {
        console.error("Borç ödeme hatası:", err);
        showToast("Borç güncellenemedi!", "error");
    }
};

window.addExtraTime = async function(machineId, extraMins = 15) {
    if (!isAdmin) return;

    const target = machines.find(m => Number(m.id) === Number(machineId));
    if (!target || target.status !== 'occupied') return;

    const now = Date.now();
    const currentEnd = Number(target.endTime);

    const baseEnd =
        Number.isFinite(currentEnd) &&
        currentEnd > now &&
        currentEnd < now + 7 * 24 * 60 * 60 * 1000
            ? currentEnd
            : now;

    const newEndTime = baseEnd + Number(extraMins) * 60000;
    const newDuration = Number(target.durationMins || 45) + Number(extraMins);

    try {
        const response = await fetch(`/api/machines/${machineId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                endTime: newEndTime,
                durationMins: newDuration
            })
        });

        if (!response.ok) {
            throw new Error('Failed to add extra time');
        }

        const updatedMachine = await response.json();

        machines = machines.map(m =>
            Number(m.id) === Number(machineId) ? updatedMachine : m
        );
        //persistLocalState();
        renderMachines();

        showToast(`Süreye +${extraMins} dakika eklendi.`);

    } catch (error) {
        console.error("Extra time update error:", error);
        showToast("Süre eklenemedi!", "error");
    }
};

// Makine Kartlarını Ekrana Çizme
function renderMachines() {
    const washers = machines.filter(m => m.type === 'washer').sort((a, b) => a.number - b.number);
    const dryers = machines.filter(m => m.type === 'dryer').sort((a, b) => a.number - b.number);

    // Özet sayaçları güncelle
    const freeWashers = washers.filter(m => m.status === 'free').length;
    const freeDryers = dryers.filter(m => m.status === 'free').length;
    document.getElementById('washer-free-count').textContent = freeWashers;
    document.getElementById('dryer-free-count').textContent = freeDryers;

    const washersGrid = document.getElementById('washers-grid');
    const dryersGrid = document.getElementById('dryers-grid');

    washersGrid.innerHTML = washers.map(m => createMachineCardHTML(m)).join('');
    dryersGrid.innerHTML = dryers.map(m => createMachineCardHTML(m)).join('');
}

function createMachineCardHTML(machine) {
    const isFree = machine.status === 'free';
    const isWasher = machine.type === 'washer';
    const remaining = !isFree ? getRemainingInfo(machine.endTime) : null;

    // Duruma göre renk paleti
    const cardBorder = isFree
        ? 'border-emerald-200 hover:border-emerald-300 bg-white'
        : remaining.isOverdue
            ? 'border-amber-300 bg-amber-50/30'
            : 'border-rose-200 bg-rose-50/20';

    const badgeClass = isFree
        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
        : 'bg-rose-100 text-rose-700 border-rose-200';

    const iconBg = isFree
        ? 'bg-emerald-50 text-emerald-600'
        : 'bg-rose-50 text-rose-600';

    // İkon SVG (Çalışırken tambur döner)
    const machineSvg = isWasher
        ? `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <rect x="3" y="2" width="18" height="20" rx="3" />
            <path d="M7 6h.01M10 6h.01" stroke-linecap="round" stroke-width="2.5" />
            <circle cx="12" cy="13.5" r="5" />
            <path class="${!isFree ? 'drum-spin' : ''}" d="M9.5 13.5c1-1.5 4-1.5 5 0" stroke-linecap="round" />
           </svg>`
        : `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <rect x="3" y="2" width="18" height="20" rx="3" />
            <path d="M7 6h.01M10 6h.01M15 6h2" stroke-linecap="round" stroke-width="2" />
            <circle cx="12" cy="13.5" r="5" />
            <g class="${!isFree ? 'drum-spin' : ''}">
                <path d="M12 10.5v6M9.4 12l5.2 3M14.6 12l-5.2 3" stroke-linecap="round" />
            </g>
           </svg>`;

    // Yönetici Kontrol Paneli (Sadece isAdmin === true iken görünür)
    let adminControlsHTML = '';
    if (isAdmin) {
        if (isFree) {
            const defaultDur = isWasher ? 45 : 60;
            const altDur1 = isWasher ? 30 : 40;
            const altDur2 = isWasher ? 60 : 90;
            adminControlsHTML = `
                <div class="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    <button onclick="openOccupyModal('${machine.id}', 'create', ${defaultDur})" class="w-full py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm text-xs font-bold transition flex items-center justify-center gap-1.5">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        İsim Gir & Dolu Yap
                    </button>
                    <div class="grid grid-cols-3 gap-1.5">
                        <button onclick="openOccupyModal('${machine.id}', 'create', ${altDur1})" class="py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition">
                            ${altDur1} dk
                        </button>
                        <button onclick="openOccupyModal('${machine.id}', 'create', ${defaultDur})" class="py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition">
                            ${defaultDur} dk
                        </button>
                        <button onclick="openOccupyModal('${machine.id}', 'create', ${altDur2})" class="py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition">
                            ${altDur2} dk
                        </button>
                    </div>
                </div>
            `;
        } else {
            adminControlsHTML = `
                <div class="mt-4 pt-3.5 border-t border-rose-100 space-y-2">
                    ${machine.paymentStatus === 'unpaid' ? `
                        <button onclick="markActiveMachinePaid('${machine.id}')" class="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm text-xs font-bold transition flex items-center justify-center gap-1.5">
                            <span>${FIXED_FEE} ₺ Ödeme Alındı İşaretle</span>
                        </button>
                    ` : ''}
                    <div class="flex gap-2">
                        <button onclick="markAsFree('${machine.id}')" class="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm text-xs font-bold transition flex items-center justify-center gap-1.5">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Boşalt
                        </button>
                        <button onclick="addExtraTime('${machine.id}', 15)" class="py-2.5 px-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition" title="15 Dakika Uzat">
                            +15 Dk
                        </button>
                    </div>
                    <button onclick="openOccupyModal('${machine.id}', 'edit')" class="w-full py-2 px-3 rounded-xl bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-200 text-xs font-semibold transition flex items-center justify-center gap-1.5">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        İsim & Ödeme Düzenle
                    </button>
                </div>
            `;
        }
    }

    // Güvenli metin gösterimi için XSS koruması
    const safeOwnerName = machine.ownerName
        ? escapeHTML(machine.ownerName)
        : 'Belirtilmedi';

    const isPaid = machine.paymentStatus !== 'unpaid';
    const paymentBadgeHTML = isPaid
        ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">✓ Ödendi (${FIXED_FEE} ₺)</span>`
        : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">! Ödenmedi (${FIXED_FEE} ₺)</span>`;

    return `
        <div class="rounded-2xl p-5 border-2 ${cardBorder} shadow-sm transition-all duration-200 flex flex-col justify-between">
            <div>
                <!-- Üst Satır: İkon ve Durum Rozeti -->
                <div class="flex items-start justify-between gap-2 mb-4">
                    <div class="w-13 h-13 p-2.5 rounded-2xl ${iconBg} flex items-center justify-center">
                        ${machineSvg}
                    </div>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${badgeClass}">
                        <span class="w-2 h-2 rounded-full ${isFree ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}"></span>
                        ${isFree ? 'BOŞ' : 'DOLU'}
                    </span>
                </div>

                <!-- Makine Adı -->
                <h3 class="text-base font-bold text-slate-900">${machine.name}</h3>

                <!-- Durum Detayı -->
                ${isFree ? `
                    <p class="text-xs text-emerald-600 font-medium mt-1 flex items-center justify-between">
                        <span>Kullanıma hazır</span>
                        <span class="text-slate-400 font-semibold">${FIXED_FEE} ₺</span>
                    </p>
                ` : `
                    <!-- Kimin Kıyafeti ve Ödeme Durumu Rozeti -->
                    <div class="mt-2.5 bg-rose-100/70 border border-rose-200/80 rounded-xl px-3 py-2 space-y-2">
                        <div class="flex items-center gap-2">
                            <div class="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <div class="min-w-0 flex-1">
                                <p class="text-[10px] font-semibold text-rose-700 uppercase tracking-wider leading-none">Kimin Kıyafeti</p>
                                <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate mt-0.5" title="${safeOwnerName}">${safeOwnerName}</p>
                            </div>
                        </div>
                        <div class="pt-1.5 border-t border-rose-200/60 flex items-center justify-between">
                            <span class="text-[10px] font-semibold text-slate-600">Ödeme:</span>
                            ${paymentBadgeHTML}
                        </div>
                    </div>

                    <!-- Tarih ve Zaman Bilgileri -->
                    <div class="mt-2 space-y-1.5 bg-white/80 rounded-xl p-2.5 border border-rose-100/80">
                        <div class="flex items-center justify-between text-xs">
                            <span class="text-slate-500">Tarih / Başlangıç:</span>
                            <span class="font-semibold text-slate-800">${formatDateTime(machine.startedAt)}</span>
                        </div>
                        <div class="flex items-center justify-between text-xs">
                            <span class="text-slate-500">Tahmini Bitiş:</span>
                            <span class="font-bold text-rose-600">${formatTime(machine.endTime)}</span>
                        </div>
                        <div class="pt-1 border-t border-slate-100 text-[11px] font-semibold ${remaining.isOverdue ? 'text-amber-600' : 'text-slate-600'} flex items-center gap-1">
                            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" />
                                <path stroke-linecap="round" d="M12 6v6l4 2" />
                            </svg>
                            <span>${remaining.text}</span>
                        </div>
                    </div>
                `}
            </div>

            ${adminControlsHTML}
        </div>
    `;
}

// Yönetici Butonlarını Güncelleme
function renderAdminButtons() {
    const desktopContainer = document.getElementById('desktop-admin-btn-container');
    const mobileContainer = document.getElementById('mobile-admin-btn-container');
    const adminBanner = document.getElementById('admin-banner');
    const studentInfo = document.getElementById('student-info-bar');
    const footerLabel = document.getElementById('footer-admin-label');

    if (isAdmin) {
        adminBanner.classList.remove('hidden');
        studentInfo.classList.add('hidden');
        if (footerLabel) footerLabel.textContent = 'Yönetici Modu Aktif';

        const logoutBtnHTML = `
            <button onclick="logoutAdmin()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Çıkış</span>
            </button>
        `;
        if (desktopContainer) desktopContainer.innerHTML = logoutBtnHTML;
        if (mobileContainer) mobileContainer.innerHTML = logoutBtnHTML;
    } else {
        adminBanner.classList.add('hidden');
        studentInfo.classList.remove('hidden');
        if (footerLabel) footerLabel.textContent = 'Yönetici Girişi';

        const loginBtnHTML = `
            <button onclick="openAdminModal()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 shadow-sm transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span>Yönetici</span>
            </button>
        `;
        if (desktopContainer) desktopContainer.innerHTML = loginBtnHTML;
        if (mobileContainer) mobileContainer.innerHTML = loginBtnHTML;
    }
}

// Güncel HTML dosyasını indir (CSS ve JavaScript dosyaları proje klasöründe kalmalıdır).
window.downloadStandaloneSite = function() {
    try {
        const htmlContent = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'index.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast("index.html indirildi. CSS ve JS klasörlerini de aynı proje klasöründe tutun.", "info");
    } catch (err) {
        console.error("İndirme hatası:", err);
        showToast("HTML dosyası indirilemedi.", "error");
    }
};

// Modal Kontrolleri
window.openAdminModal = function() {
    if (isAdmin) return;
    const modal = document.getElementById('admin-modal');
    const input = document.getElementById('pin-input');
    const errorEl = document.getElementById('pin-error');
    errorEl.classList.add('hidden');
    input.value = '';
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => input.focus(), 100);
};

window.closeAdminModal = function() {
    const modal = document.getElementById('admin-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
};

window.handleAdminLogin = async function(e) {
    e.preventDefault();

    const input = document.getElementById('pin-input');
    const errorEl = document.getElementById('pin-error');

    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                password: input.value.trim()
            })
        });

        if (!response.ok) {
            throw new Error('Incorrect admin password');
        }

        isAdmin = true;

        closeAdminModal();
        renderAdminButtons();
        renderMachines();
        loadDebtsFromBackend();
        renderUnpaidList();

        showToast("Yönetici moduna giriş yapıldı.", "info");

    } catch (error) {
        errorEl.classList.remove('hidden');
        input.value = '';
        input.focus();

        console.error("Admin login error:", error);
    }
};

window.logoutAdmin = async function() {
    try {
        const response = await fetch("/api/admin/logout", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Admin logout failed");
        }

        isAdmin = false;

        renderAdminButtons();
        renderMachines();
        await loadDebtsFromBackend();
        renderUnpaidList();

        showToast("Yönetici oturumu kapatıldı.");

    } catch (error) {
        console.error("Logout error:", error);
        showToast("Çıkış yapılamadı. Tekrar deneyin.", "error");
    }
};

// Manuel Borç Ekleme Modalı İşlemleri
window.openManualDebtModal = function() {
    if (!isAdmin) return;
    document.getElementById('manual-debt-owner').value = '';
    document.getElementById('manual-debt-machine').value = 'Çamaşır Makinesi';
    const modal = document.getElementById('manual-debt-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
};

window.closeManualDebtModal = function() {
    const modal = document.getElementById('manual-debt-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
};


window.handleManualDebtSubmit = async function(e) {
    e.preventDefault();

    if (!isAdmin) return;

    const ownerName = document.getElementById('manual-debt-owner').value.trim();
    const machineName = document.getElementById('manual-debt-machine').value;

    if (!ownerName) return;

    const now = Date.now();

    const debtRecord = {
        ownerName: ownerName,
        machineName: machineName,
        fee: FIXED_FEE,
        usedAt: now,
        createdAt: now
    };

    try {
        const response = await fetch('/api/debts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(debtRecord)
        });

        if (!response.ok) {
            throw new Error('Failed to save debt to PostgreSQL');
        }

        const savedDebt = await response.json();

        unpaidRecords = [savedDebt, ...unpaidRecords];

        //persistLocalState();
        renderUnpaidList();
        closeManualDebtModal();

        showToast("Borç kaydı PostgreSQL'e eklendi.");

    } catch (err) {
        console.error("Manuel borç ekleme hatası:", err);
        showToast("Borç PostgreSQL'e kaydedilemedi!", "error");
    }
};


// window.openPinSettingsModal = function() {
//     const modal = document.getElementById('pin-settings-modal');
//     document.getElementById('new-pin-input').value = '';
//     modal.classList.remove('hidden');
//     modal.classList.add('flex');
// };

// window.closePinSettingsModal = function() {
//     const modal = document.getElementById('pin-settings-modal');
//     modal.classList.add('hidden');
//     modal.classList.remove('flex');
// };

// window.handlePinChange = async function(e) {
//     e.preventDefault();
//     const newPin = document.getElementById('new-pin-input').value.trim();
//     if (newPin.length < 4) return;

//     adminPin = newPin;
//     persistLocalState();

//     if (useFirestore && currentUser && db) {
//         try {
//             const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'adminConfig');
//             await setDoc(configRef, { pin: newPin }, { merge: true });
//             showToast("Yeni yönetici PIN kodu kaydedildi.");
//         } catch (err) {
//             console.error("PIN güncelleme hatası:", err);
//             showToast("PIN güncellenirken hata oluştu!", "error");
//         }
//     } else {
//         showToast("Yeni yönetici PIN kodu ayarlandı.");
//     }
//     closePinSettingsModal();
// };

// Uygulamayı Başlat



// The application follows this sequence:
// 1. Check the admin session.
// 2. Load machines from PostgreSQL.
// 3. Load debts from PostgreSQL.
// 4. Finish startup after both data requests complete.
// Machine and debt requests run simultaneously, rather than waiting for one another.
async function startApp() {
    await initApp();

    await Promise.all([
        loadMachinesFromBackend(),
        loadDebtsFromBackend()
    ]);
}

startApp();


// Search unpaid debts by student name
const debtSearchInput = document.getElementById('debt-search-input');

if (debtSearchInput) {
    debtSearchInput.addEventListener('input', function() {
        const searchTerm = this.value
            .trim()
            .toLocaleLowerCase('tr-TR');

        const studentEntries = document.querySelectorAll(
            '#unpaid-list-container details'
        );

        studentEntries.forEach(entry => {
            const studentName = entry.querySelector('summary')
                ?.textContent
                .toLocaleLowerCase('tr-TR') || '';

            entry.classList.toggle(
                'hidden',
                !studentName.includes(searchTerm)
            );
        });
    });
}
